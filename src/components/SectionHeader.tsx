import React from 'react';

interface SectionHeaderProps {
  index: string;
  label: string;
  title: React.ReactNode;
  description?: string;
  light?: boolean;
  /** Optional content shown to the right of the heading (below it on phones). */
  aside?: React.ReactNode;
  /** Optional content rendered under the heading, in the same column. */
  children?: React.ReactNode;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  index,
  label,
  title,
  description,
  light = false,
  aside,
  children,
}) => {
  const heading = (
    <div className="section-heading">
      <h2>{title}</h2>
      {description && (
        <p className={light ? 'text-workbench-muted' : undefined}>{description}</p>
      )}
      {children}
    </div>
  );
  return (
    <>
      <div className="section-kicker">
        <span>{index} / {label}</span>
        <span>UAV ND · NOTRE DAME</span>
      </div>
      {aside ? (
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-x-10">
          {heading}
          <div className="mb-[44px] md:shrink-0">{aside}</div>
        </div>
      ) : (
        heading
      )}
    </>
  );
};

export default SectionHeader;
