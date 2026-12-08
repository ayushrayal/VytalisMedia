/**
 * Consistent section eyebrow + editorial display heading + optional lead paragraph.
 */
export default function SectionHeading({
  eyebrow,
  title,
  emphasis,
  lead,
  headingStyle,
}) {
  return (
    <>
      <div className="eyebrow rv">{eyebrow}</div>
      <h2 className="section-title rv" style={headingStyle}>
        {title} {emphasis ? <em>{emphasis}</em> : null}
      </h2>
      {lead ? <p className="lead rv">{lead}</p> : null}
    </>
  );
}
