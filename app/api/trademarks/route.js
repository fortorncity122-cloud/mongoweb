import { NextResponse } from "next/server";

import { getDatasetConfig } from "@/lib/datasets";
import getClientPromise from "@/lib/mongodb";
import { buildSearchFilter, serializeRecord } from "@/lib/records";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const dataset = searchParams.get("dataset") || "pubdata";
    const query = (searchParams.get("q") || "").trim();
    const field = searchParams.get("field") || "allFields";
    const page = Math.max(Number(searchParams.get("page") || "1"), 1);
    const limit = Math.min(Math.max(Number(searchParams.get("limit") || "100"), 1), 100);
    const classes = searchParams.getAll("class").filter(Boolean);

    const config = getDatasetConfig(dataset);
    const client = await getClientPromise();
    const collection = client.db(config.dbName).collection(config.collectionName);
    const filter = buildSearchFilter({ query, field, classes });
    const skip = (page - 1) * limit;

    const [total, records] = await Promise.all([
      collection.countDocuments(filter),
      collection.find(filter).sort({ "Application Number": 1 }).skip(skip).limit(limit).toArray(),
    ]);

    return NextResponse.json({
      dataset,
      total,
      page,
      totalPages: Math.max(Math.ceil(total / limit), 1),
      records: records.map(serializeRecord),
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
