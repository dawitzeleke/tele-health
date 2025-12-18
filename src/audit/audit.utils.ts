const EXCLUDED_FIELDS = ['updatedAt', 'hashedRefreshToken'];

export function getUpdatedFieldsDiff(before: any, after: any) {
  const diff: Record<string, { before: any; after: any }> = {};

  if (!before || !after) return diff;

  for (const key of Object.keys(after)) {
    // skip excluded fields
    if (EXCLUDED_FIELDS.includes(key)) continue;

    // skip if no change
    if (before[key] === after[key]) continue;

    diff[key] = {
      before: before[key],
      after: after[key],
    };
  }

  return diff;
}
