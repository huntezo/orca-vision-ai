import dicomParser from "dicom-parser";

export interface DicomMetadata {
  patientName: string;
  patientId: string;
  studyDate: string;
  studyDescription: string;
  seriesDescription: string;
  modality: string;
  institution: string;
  rows: number;
  columns: number;
  bitsAllocated: number;
  bitsStored: number;
  pixelRepresentation: number;
  windowCenter: number;
  windowWidth: number;
  rescaleIntercept: number;
  rescaleSlope: number;
  photometricInterpretation: string;
  samplesPerPixel: number;
  allTags: Array<{ tag: string; name: string; value: string }>;
}

const TAG_NAMES: Record<string, string> = {
  "x00080005": "Specific Character Set",
  "x00080008": "Image Type",
  "x00080016": "SOP Class UID",
  "x00080018": "SOP Instance UID",
  "x00080020": "Study Date",
  "x00080021": "Series Date",
  "x00080030": "Study Time",
  "x00080050": "Accession Number",
  "x00080060": "Modality",
  "x00080070": "Manufacturer",
  "x00080080": "Institution Name",
  "x00080090": "Referring Physician",
  "x00081030": "Study Description",
  "x0008103e": "Series Description",
  "x00100010": "Patient Name",
  "x00100020": "Patient ID",
  "x00100030": "Patient Birth Date",
  "x00100040": "Patient Sex",
  "x00101010": "Patient Age",
  "x00180050": "Slice Thickness",
  "x00180060": "KVP",
  "x00180088": "Spacing Between Slices",
  "x00181151": "X-Ray Tube Current",
  "x00200011": "Series Number",
  "x00200013": "Instance Number",
  "x00200032": "Image Position",
  "x00200037": "Image Orientation",
  "x00280002": "Samples Per Pixel",
  "x00280004": "Photometric Interpretation",
  "x00280010": "Rows",
  "x00280011": "Columns",
  "x00280030": "Pixel Spacing",
  "x00280100": "Bits Allocated",
  "x00280101": "Bits Stored",
  "x00280102": "High Bit",
  "x00280103": "Pixel Representation",
  "x00281050": "Window Center",
  "x00281051": "Window Width",
  "x00281052": "Rescale Intercept",
  "x00281053": "Rescale Slope",
};

function formatTag(tag: string): string {
  // "x00100010" -> "(0010,0010)"
  const clean = tag.replace("x", "");
  return `(${clean.slice(0, 4)},${clean.slice(4)})`.toUpperCase();
}

function formatDate(dateStr: string): string {
  if (!dateStr || dateStr.length < 8) return dateStr || "";
  return `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`;
}

function getString(dataSet: dicomParser.DataSet, tag: string): string {
  try {
    return dataSet.string(tag)?.trim() || "";
  } catch {
    return "";
  }
}

function getNumber(dataSet: dicomParser.DataSet, tag: string, fallback: number = 0): number {
  try {
    const val = dataSet.uint16(tag) ?? dataSet.int16(tag);
    return val ?? fallback;
  } catch {
    try {
      const strVal = dataSet.string(tag);
      return strVal ? parseFloat(strVal) : fallback;
    } catch {
      return fallback;
    }
  }
}

export function parseDicomFile(arrayBuffer: ArrayBuffer): { metadata: DicomMetadata; dataSet: dicomParser.DataSet } {
  const byteArray = new Uint8Array(arrayBuffer);
  const dataSet = dicomParser.parseDicom(byteArray);

  const allTags: Array<{ tag: string; name: string; value: string }> = [];
  
  for (const propertyName in dataSet.elements) {
    const element = dataSet.elements[propertyName];
    if (element.length > 256 || element.length < 0) continue; // skip pixel data and long binary
    const name = TAG_NAMES[propertyName] || propertyName;
    let value = "";
    try {
      value = dataSet.string(propertyName)?.trim() || "";
    } catch {
      value = `[binary ${element.length} bytes]`;
    }
    if (value) {
      allTags.push({ tag: formatTag(propertyName), name, value });
    }
  }

  const metadata: DicomMetadata = {
    patientName: getString(dataSet, "x00100010").replace(/\^/g, " "),
    patientId: getString(dataSet, "x00100020"),
    studyDate: formatDate(getString(dataSet, "x00080020")),
    studyDescription: getString(dataSet, "x00081030"),
    seriesDescription: getString(dataSet, "x0008103e"),
    modality: getString(dataSet, "x00080060"),
    institution: getString(dataSet, "x00080080"),
    rows: getNumber(dataSet, "x00280010"),
    columns: getNumber(dataSet, "x00280011"),
    bitsAllocated: getNumber(dataSet, "x00280100", 16),
    bitsStored: getNumber(dataSet, "x00280101", 16),
    pixelRepresentation: getNumber(dataSet, "x00280103"),
    windowCenter: (() => { try { const v = dataSet.string("x00281050"); return v ? parseFloat(v) : 0; } catch { return 0; } })(),
    windowWidth: (() => { try { const v = dataSet.string("x00281051"); return v ? parseFloat(v) : 0; } catch { return 0; } })(),
    rescaleIntercept: (() => { try { const v = dataSet.string("x00281052"); return v ? parseFloat(v) : 0; } catch { return 0; } })(),
    rescaleSlope: (() => { try { const v = dataSet.string("x00281053"); return v ? parseFloat(v) : 1; } catch { return 1; } })(),
    photometricInterpretation: getString(dataSet, "x00280004"),
    samplesPerPixel: getNumber(dataSet, "x00280002", 1),
    allTags,
  };

  return { metadata, dataSet };
}

export function dicomToImageDataUrl(dataSet: dicomParser.DataSet, metadata: DicomMetadata, customWC?: number, customWW?: number): string {
  const { rows, columns, bitsAllocated, rescaleSlope, rescaleIntercept, photometricInterpretation, samplesPerPixel } = metadata;
  const windowCenter = customWC ?? metadata.windowCenter;
  const windowWidth = customWW ?? metadata.windowWidth;

  if (!rows || !columns) throw new Error("Missing image dimensions in DICOM");

  const pixelDataElement = dataSet.elements["x7fe00010"];
  if (!pixelDataElement) throw new Error("No pixel data found in DICOM file");

  const canvas = document.createElement("canvas");
  canvas.width = columns;
  canvas.height = rows;
  const ctx = canvas.getContext("2d")!;
  const imageData = ctx.createImageData(columns, rows);

  // RGB images
  if (samplesPerPixel === 3) {
    const pixelData = new Uint8Array(dataSet.byteArray.buffer, pixelDataElement.dataOffset, pixelDataElement.length);
    for (let i = 0; i < rows * columns; i++) {
      imageData.data[i * 4] = pixelData[i * 3];
      imageData.data[i * 4 + 1] = pixelData[i * 3 + 1];
      imageData.data[i * 4 + 2] = pixelData[i * 3 + 2];
      imageData.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL("image/png");
  }

  // Grayscale images
  let pixelData: Int16Array | Uint16Array | Uint8Array;
  if (bitsAllocated === 16) {
    if (metadata.pixelRepresentation === 1) {
      pixelData = new Int16Array(dataSet.byteArray.buffer, pixelDataElement.dataOffset, pixelDataElement.length / 2);
    } else {
      pixelData = new Uint16Array(dataSet.byteArray.buffer, pixelDataElement.dataOffset, pixelDataElement.length / 2);
    }
  } else {
    pixelData = new Uint8Array(dataSet.byteArray.buffer, pixelDataElement.dataOffset, pixelDataElement.length);
  }

  // Apply rescale and window/level
  let wc = windowCenter || 0;
  let ww = windowWidth || 0;

  if (!ww) {
    // Auto-calculate window from pixel data
    let min = Infinity, max = -Infinity;
    for (let i = 0; i < pixelData.length; i++) {
      const v = pixelData[i] * rescaleSlope + rescaleIntercept;
      if (v < min) min = v;
      if (v > max) max = v;
    }
    wc = (max + min) / 2;
    ww = max - min || 1;
  }

  const lower = wc - ww / 2;
  const upper = wc + ww / 2;
  const invert = photometricInterpretation === "MONOCHROME1";

  for (let i = 0; i < pixelData.length && i < rows * columns; i++) {
    let hounsfieldValue = pixelData[i] * rescaleSlope + rescaleIntercept;
    let normalized = ((hounsfieldValue - lower) / (upper - lower)) * 255;
    normalized = Math.max(0, Math.min(255, normalized));
    if (invert) normalized = 255 - normalized;
    const byte = Math.round(normalized);
    imageData.data[i * 4] = byte;
    imageData.data[i * 4 + 1] = byte;
    imageData.data[i * 4 + 2] = byte;
    imageData.data[i * 4 + 3] = 255;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/png");
}
