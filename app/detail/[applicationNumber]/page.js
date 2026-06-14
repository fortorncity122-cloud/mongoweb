"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

function field(record, key, fallback = "N/A") {
  return record.raw?.[key] || fallback;
}

export default function DetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const dataset = searchParams.get("dataset") || "pubdata";
  const [record, setRecord] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (localStorage.getItem("isAuth") !== "true") {
      router.replace("/");
    }
  }, [router]);

  useEffect(() => {
    async function fetchRecord() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/trademarks/${encodeURIComponent(params.applicationNumber)}?dataset=${dataset}`);
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || "Could not load record.");
        }

        setRecord(payload.record);
      } catch (fetchError) {
        setError(fetchError.message);
      } finally {
        setLoading(false);
      }
    }

    fetchRecord();
  }, [dataset, params.applicationNumber]);

  function logout() {
    localStorage.removeItem("isAuth");
    router.push("/");
  }

  return (
    <>
      <header className="app-header">
        <div>
          <h1>Trademark Detail</h1>
          <p className="version">{dataset === "2024" ? "2024 Data" : "Published Data"}</p>
        </div>
        <button className="btn btn-outline btn-sm" type="button" onClick={logout}>Logout</button>
      </header>

      <main className="main-container">
        <section className="card detail-card">
          <Link href="/search" className="back-btn">Back to Search</Link>

          {loading ? <p className="empty-state">Loading details...</p> : null}
          {error ? <p className="error">{error}</p> : null}

          {record ? (
            <>
              <div className="detail-header">
                {record.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="logo-box" src={record.logo} alt={`${record.markName} logo`} />
                ) : (
                  <div className="logo-box">No Logo</div>
                )}
                <div>
                  <h2>{record.markName}</h2>
                  <p><strong>App Number:</strong> {record.applicationNumber}</p>
                  <p><strong>Status:</strong> {record.status}</p>
                </div>
              </div>

              <h3>Registration Details</h3>
              <DetailRow label="Application Type" value={field(record, "Application Type:")} />
              <DetailRow label="Filing Number" value={field(record, "Filing Number:")} />
              <DetailRow label="Filing Date" value={field(record, "Filing Date:")} />
              <DetailRow label="Registration Number" value={field(record, "Registration Number:")} />
              <DetailRow label="Registration Date" value={field(record, "Registration Date:")} />
              <DetailRow label="Gazette Number" value={field(record, "Gazette Number:")} />

              <hr className="divider" />

              <h3>Mark Details</h3>
              <DetailRow label="Mark Translation" value={field(record, "Mark Translation:")} />
              <DetailRow label="Mark Feature Word" value={field(record, "Mark Feature Word:")} />
              <DetailRow label="Disclaimer" value={field(record, "Disclaimer:")} />
              <DetailRow label="Mark Color" value={field(record, "Mark Color:")} />

              <hr className="divider" />

              <h3>Entities</h3>
              <DetailRow label="Applicant" value={`${record.applicantName}${record.raw?.Applicant?.address ? `\n${record.raw.Applicant.address}` : ""}`} />
              <DetailRow label="Representative" value={`${record.representativeName}${record.raw?.Representative?.address ? `\n${record.raw.Representative.address}` : ""}`} />

              <hr className="divider" />

              <h3>Classes</h3>
              <DetailRow
                label="Vienna Classes"
                value={Array.isArray(record.raw?.["Vienna Classes"]) ? record.raw["Vienna Classes"].filter(Boolean).join(", ") || "N/A" : "N/A"}
              />
              {Array.isArray(record.raw?.Classes) && record.raw.Classes.length > 0 ? (
                record.raw.Classes.map((item, index) => (
                  <div className="class-box" key={`${item.class_no}-${index}`}>
                    <strong>Class {item.class_no}</strong>
                    <div>{item.classes_type || "No description available."}</div>
                  </div>
                ))
              ) : (
                <div className="class-box">
                  <strong>Class(es): {record.classNumbers.join(", ") || "N/A"}</strong>
                  <div>Description not available in old format.</div>
                </div>
              )}
            </>
          ) : null}
        </section>
      </main>
    </>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="detail-row">
      <div className="detail-label">{label}:</div>
      <div className="detail-value">{String(value || "N/A").split("\n").map((line, index) => (
        <span key={`${label}-${index}`}>
          {line}
          <br />
        </span>
      ))}</div>
    </div>
  );
}
