/**
 * Generates clean, human-readable reference IDs for hospital records
 * Example: generateCode('APT', 12) => 'APT-2026-0012'
 */
const generateCode = async (Model, fieldName, prefix, includeYear = true) => {
  const count = await Model.countDocuments();
  const year = new Date().getFullYear();
  let nextNum = count + 1;

  // Ensure uniqueness even if records were deleted
  while (true) {
    const padded = String(nextNum).padStart(4, '0');
    const code = includeYear ? `${prefix}-${year}-${padded}` : `${prefix}-${padded}`;
    const existing = await Model.findOne({ [fieldName]: code }).select('_id').lean();
    if (!existing) return code;
    nextNum += 1;
  }
};

module.exports = { generateCode };
