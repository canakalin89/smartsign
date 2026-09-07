function normalizeBirthdayName(name) {
  return String(name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('tr-TR');
}

export function birthdayRecordKey(record) {
  return `${normalizeBirthdayName(record?.name)}\u0000${String(record?.birth_date || '').trim()}`;
}

export function prepareBirthdayImport(existingRecords = [], incomingRecords = []) {
  const existingStudentKeys = new Set(
    existingRecords
      .filter(record => !record?.role || record.role === 'student')
      .map(birthdayRecordKey),
  );

  const recordsToCreate = [];
  let duplicateCount = 0;

  for (const record of incomingRecords) {
    const key = birthdayRecordKey(record);
    if (existingStudentKeys.has(key)) {
      duplicateCount += 1;
      continue;
    }

    existingStudentKeys.add(key);
    recordsToCreate.push(record);
  }

  return { recordsToCreate, duplicateCount };
}
