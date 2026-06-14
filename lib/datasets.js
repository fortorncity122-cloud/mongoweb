export const DATASETS = {
  "2024": {
    label: "2024 Data",
    dbName: "trademark_2024",
    collectionName: "records",
  },
  pubdata: {
    label: "Published Data",
    dbName: "trademark_pubdata",
    collectionName: "records",
  },
};

export function getDatasetConfig(datasetKey) {
  return DATASETS[datasetKey] || DATASETS.pubdata;
}
