import { NextResponse } from "next/server";

import { getDatasetConfig } from "@/lib/datasets";
import getClientPromise from "@/lib/mongodb";
import { serializeRecord } from "@/lib/records";

export async function GET(request, { params }) {
  try {
    const { searchParams } = new URL(request.url);
    const dataset = searchParams.get("dataset") || "pubdata";
    const applicationNumber = decodeURIComponent(params.applicationNumber);

    const config = getDatasetConfig(dataset);
    const client = await getClientPromise();
    const collection = client.db(config.dbName).collection(config.collectionName);
    const record = await collection.findOne({ "Application Number": applicationNumber });

    if (!record) {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }

    return NextResponse.json({ record: serializeRecord(record) });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
