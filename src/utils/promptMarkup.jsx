export function renderUnderlineMarkup(text, underlineClassName, underlineStyle) {
  if (!text || !text.includes('*')) return text;
  return text.split(/(\*[^*]+\*)/g).map((part, idx) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
      <u key={idx} className={underlineClassName} style={underlineStyle}>
        {part.slice(1, -1)}
      </u>
    ) : (
      part
    )
  );
}

export function renderStemWithBlank(questionText, previewWord, { status, underlineClassName, underlineStyle } = {}) {
  if (!questionText) return questionText;
  if (!questionText.includes('___')) {
    return renderUnderlineMarkup(questionText, underlineClassName, underlineStyle);
  }
  const parts = questionText.split('___');
  const cls =
    status === 'correct'
      ? 'exam-blank is-correct'
      : status === 'retry'
      ? 'exam-blank is-retry'
      : 'exam-blank';
  return (
    <>
      {renderUnderlineMarkup(parts[0], underlineClassName, underlineStyle)}
      <span className={cls}>{previewWord || '_____'}</span>
      {renderUnderlineMarkup(parts.slice(1).join('___'), underlineClassName, underlineStyle)}
    </>
  );
}
