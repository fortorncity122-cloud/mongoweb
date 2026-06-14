export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getMarkName(record) {
  return record["Mark:"] || record["Trademark Name"] || "N/A";
}

export function getApplicantName(record) {
  return record.Applicant?.name || record["Applicant Name"] || "N/A";
}

export function getRepresentativeName(record) {
  return record.Representative?.name || record["Representative Name"] || "N/A";
}

export function getStatus(record) {
  return record["Status:"] || record.Status || "Unknown";
}

export function getClassNumbers(record) {
  if (Array.isArray(record.Classes)) {
    return record.Classes.map((item) => String(item.class_no || "").trim()).filter(Boolean);
  }

  if (record.Class) {
    return String(record.Class).split(",").map((item) => item.trim()).filter(Boolean);
  }

  return [];
}

export function serializeRecord(record) {
  return {
    id: record._id?.toString(),
    applicationNumber: record["Application Number"] || "",
    logo: record.logo || "",
    markName: getMarkName(record),
    applicantName: getApplicantName(record),
    representativeName: getRepresentativeName(record),
    status: getStatus(record),
    classNumbers: getClassNumbers(record),
    raw: record,
  };
}

export function buildSearchFilter({ query, field, classes }) {
  const andFilters = [];

  if (query) {
    const regex = { $regex: escapeRegex(query), $options: "i" };

    if (field === "appNumber") {
      andFilters.push({ "Application Number": regex });
    } else if (field === "tmName") {
      andFilters.push({ $or: [{ "Mark:": regex }, { "Trademark Name": regex }] });
    } else if (field === "applicantName") {
      andFilters.push({ $or: [{ "Applicant.name": regex }, { "Applicant Name": regex }] });
    } else if (field === "repName") {
      andFilters.push({ $or: [{ "Representative.name": regex }, { "Representative Name": regex }] });
    } else {
      andFilters.push({
        $or: [
          { "Application Number": regex },
          { "Mark:": regex },
          { "Trademark Name": regex },
          { "Applicant.name": regex },
          { "Applicant Name": regex },
          { "Representative.name": regex },
          { "Representative Name": regex },
        ],
      });
    }
  }

  if (classes.length > 0) {
    andFilters.push({
      $and: classes.map((classNumber) => ({
        $or: [
          { "Classes.class_no": classNumber },
          { Class: { $regex: `(^|,\\s*)${escapeRegex(classNumber)}(\\s*,|$)` } },
        ],
      })),
    });
  }

  return andFilters.length > 0 ? { $and: andFilters } : {};
}
