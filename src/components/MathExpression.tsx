import katex from "katex";

type MathExpressionProps = {
  expression: string;
  displayMode?: boolean;
};

export function MathExpression({
  expression,
  displayMode = false,
}: MathExpressionProps) {
  const Element = displayMode ? "div" : "span";
  const html = katex.renderToString(expression, { displayMode, trust: false });

  return (
    <Element
      className={`math-expression ${displayMode ? "guided-learning-equation" : ""}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
