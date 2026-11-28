import React from 'react';

interface SectionHeaderProps {
  index: string;
  label: string;
  title: React.ReactNode;
  description?: string;
  light?: boolean;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  index,
  label,
  title,
  description,
  light = false,
}) => {
  return (
    <>
      <div className="section-kicker">
        <span>{index} / {label}</span>
        <span>UAV ND · NOTRE DAME</span>
      </div>
      <div className="section-heading">
        <h2>{title}</h2>
        {description && (
          <p className={light ? 'text-workbench-muted' : undefined}>{description}</p>
        )}
      </div>
    </>
  );
};

export default SectionHeader;
