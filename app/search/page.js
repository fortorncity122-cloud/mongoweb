"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const fields = [
  ["appNumber", "Application Number"],
  ["tmName", "Trademark Name"],
  ["applicantName", "Applicant Name"],
  ["repName", "Representative Name"],
  ["allFields", "Search All Fields"],
];

const datasets = [
  ["pubdata", "Published Data"],
  ["2024", "2024 Data"],
];

function getStatusClass(status) {
  const value = status.toLowerCase();
  if (value.includes("active") || value.includes("registered")) return "status-active";
  if (value.includes("pending") || value.includes("examining") || value.includes("published")) return "status-pending";
  if (value.includes("expired") || value.includes("refused") || value.includes("abandoned") || value.includes("cancelled")) return "status-expired";
  return "status-default";
}

export default function SearchPage() {
  const router = useRouter();
  const [dataset, setDataset] = useState("pubdata");
  const [searchText, setSearchText] = useState("");
  const [searchField, setSearchField] = useState("allFields");
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ records: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const classNumbers = useMemo(() => Array.from({ length: 45 }, (_, index) => String(index + 1)), []);

  useEffect(() => {
    if (localStorage.getItem("isAuth") !== "true") {
      router.replace("/");
    }
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      dataset,
      q: searchText,
      field: searchField,
      page: String(page),
      limit: "100",
    });

    selectedClasses.forEach((classNumber) => params.append("class", classNumber));

    async function fetchRecords() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/trademarks?${params.toString()}`, {
          signal: controller.signal,
        });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || "Could not load records.");
        }

        setData(payload);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message);
          setData({ records: [], total: 0, totalPages: 1 });
        }
      } finally {
        setLoading(false);
      }
    }

    fetchRecords();
    return () => controller.abort();
  }, [dataset, searchText, searchField, selectedClasses, page]);

  function resetToFirstPage(action) {
    setPage(1);
    action();
  }

  function toggleClass(classNumber) {
    resetToFirstPage(() => {
      setSelectedClasses((current) =>
        current.includes(classNumber)
          ? current.filter((item) => item !== classNumber)
          : [...current, classNumber]
      );
    });
  }

  function logout() {
    localStorage.removeItem("isAuth");
    router.push("/");
  }

  async function copyTable() {
    const rows = data.records.map((record) =>
      [
        record.applicationNumber,
        record.markName,
        record.status,
        record.applicantName,
        record.representativeName,
        record.classNumbers.join(", "),
      ].join("\t")
    );
    await navigator.clipboard.writeText(
      ["Application Number\tTrademark Name\tStatus\tApplicant Name\tRepresentative Name\tClass", ...rows].join("\n")
    );
  }

  return (
    <>
      <header className="app-header">
        <div>
          <h1>Trademark Data Search</h1>
          <p className="version">Version 6.1</p>
        </div>
        <button className="btn btn-outline btn-sm" type="button" onClick={logout}>Logout</button>
      </header>

      <main className="main-container">
        <aside className="left-container card">
          <section>
            <h2 className="section-title">Search & Filter</h2>

            <div className="input-group">
              <label htmlFor="dataset">Dataset</label>
              <select
                id="dataset"
                value={dataset}
                onChange={(event) => resetToFirstPage(() => setDataset(event.target.value))}
              >
                {datasets.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label htmlFor="searchInput">
                {searchField === "allFields" ? "Search All Fields" : fields.find(([value]) => value === searchField)?.[1]}
              </label>
              <input
                id="searchInput"
                type="text"
                placeholder="Search App No, Trademark, Applicant, or Representative"
                value={searchText}
                onChange={(event) => resetToFirstPage(() => setSearchText(event.target.value))}
              />
            </div>

            <div className="radio-group">
              {fields.map(([value, label]) => (
                <label className="radio-item" key={value}>
                  <input
                    type="radio"
                    name="searchField"
                    value={value}
                    checked={searchField === value}
                    onChange={() => resetToFirstPage(() => setSearchField(value))}
                  />
                  {label}
                </label>
              ))}
            </div>
          </section>

          <hr className="divider" />

          <section>
            <label className="section-label">Filter by Nice Class:</label>
            <div className="checkbox-grid">
              {classNumbers.map((classNumber) => (
                <label className="checkbox-item" key={classNumber}>
                  <input
                    type="checkbox"
                    checked={selectedClasses.includes(classNumber)}
                    onChange={() => toggleClass(classNumber)}
                  />
                  {classNumber}
                </label>
              ))}
            </div>
          </section>

          <button className="btn btn-outline" type="button" onClick={copyTable}>Copy Table Data</button>
        </aside>

        <section className="right-container card">
          <div className="pagination">
            <button className="btn btn-sm" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
              Previous
            </button>
            <div className="pagination-info">
              <span className="page-badge">Page {page} of {data.totalPages}</span>
              <span className="total-badge">Total records: {data.total}</span>
            </div>
            <button className="btn btn-sm" disabled={page >= data.totalPages} onClick={() => setPage((current) => current + 1)}>
              Next
            </button>
          </div>

          {error ? <p className="error">{error}</p> : null}
          {loading ? <p className="empty-state">Loading records...</p> : null}

          {!loading && !error ? (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Logo</th>
                    <th>Application Number</th>
                    <th>Trademark Name</th>
                    <th>Status</th>
                    <th>Applicant Name</th>
                    <th>Representative Name</th>
                    <th>Class</th>
                  </tr>
                </thead>
                <tbody>
                  {data.records.map((record) => (
                    <tr key={`${dataset}-${record.applicationNumber}`}>
                      <td>
                        {record.logo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img className="logo-box" src={record.logo} alt={`${record.markName} logo`} />
                        ) : (
                          <div className="logo-box">No Logo</div>
                        )}
                      </td>
                      <td>
                        <Link className="table-link" href={`/detail/${encodeURIComponent(record.applicationNumber)}?dataset=${dataset}`}>
                          {record.applicationNumber}
                        </Link>
                      </td>
                      <td>{record.markName}</td>
                      <td><span className={`status-badge ${getStatusClass(record.status)}`}>{record.status}</span></td>
                      <td>{record.applicantName}</td>
                      <td>{record.representativeName}</td>
                      <td>{record.classNumbers.join(", ") || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.records.length === 0 ? <p className="empty-state">No records found.</p> : null}
            </div>
          ) : null}
        </section>
      </main>
    </>
  );
}
