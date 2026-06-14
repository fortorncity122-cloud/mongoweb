export const DATASETS = {
  "2024": {
    label: "2024 Data",
    dbName: "mt",
    collectionName: "records_2024",
  },
  pubdata: {
    label: "Published Data",
    dbName: "mt",
    collectionName: "records_pubdata",
  },
};

export function getDatasetConfig(datasetKey) {
  return DATASETS[datasetKey] || DATASETS.pubdata;
}
