function normalizeDutyText(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('tr-TR');
}

export function dutyRecordKey(record) {
  return [
    String(record?.date || '').trim(),
    normalizeDutyText(record?.teacher_name),
    normalizeDutyText(record?.area),
  ].join('\u0000');
}

export function prepareDutyImport(existingRecords = [], incomingRecords = []) {
  const seenKeys = new Set(existingRecords.map(dutyRecordKey));
  const recordsToCreate = [];
  let duplicateCount = 0;

  for (const record of incomingRecords) {
    const key = dutyRecordKey(record);
    if (seenKeys.has(key)) {
      duplicateCount += 1;
      continue;
    }

    seenKeys.add(key);
    recordsToCreate.push(record);
  }

  return { recordsToCreate, duplicateCount };
}
