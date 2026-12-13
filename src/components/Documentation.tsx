import React from 'react';
import { Download } from 'lucide-react';
import charterDoc from '../docs/uavnd_charter.pdf';
import constitutionDoc from '../docs/club_constitution__summer_sao_submission_.pdf';
import flyerDoc from '../docs/uavnd_flyer_final_2.0.pdf';
import tpDoc from '../docs/uavnd_tp__submission.pdf';
import safetyDoc from '../docs/uavnd_safety_handbook.pdf';

const documents = [
  { code: 'DOC.01', title: 'AUVSI Technical Design Paper (submission)', category: 'Technical', year: '2021', file: tpDoc, size: '1.1MB' },
  { code: 'DOC.02', title: 'Safety Handbook', category: 'Safety', year: '2020–21', file: safetyDoc, size: '170KB' },
  { code: 'DOC.03', title: 'Club Charter', category: 'Governance', year: '2020–21', file: charterDoc, size: '238KB' },
  { code: 'DOC.04', title: 'Club Constitution', category: 'Governance', year: '2020–21', file: constitutionDoc, size: '65KB' },
  { code: 'DOC.05', title: 'Club Flyer', category: 'Information', year: '2020–21', file: flyerDoc, size: '492KB' },
];

const Documentation: React.FC = () => {
  return (
    <section
      id="documentation"
      aria-labelledby="documentation-title"
      className="relative bg-arch-bg border-t border-line px-[6%] md:px-[7%] py-14 md:py-16"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-4">
          <h2
            id="documentation-title"
            className="font-display font-black uppercase tracking-headline leading-[0.98] text-[clamp(28px,3vw,40px)] text-white m-0 mb-4"
          >
            Founding documents.
          </h2>
          <p className="text-[14px] leading-[1.7] text-white/90 max-w-[320px] m-0">
            Governance, safety and technical papers from the club&apos;s first years (2020–21), as PDFs.
          </p>
        </div>

        <ul className="lg:col-span-8 border border-line divide-y divide-line m-0 p-0 list-none">
          {documents.map((doc) => (
            <li key={doc.code}>
              <a
                href={doc.file}
                download
                className="group grid grid-cols-[1fr_auto] sm:grid-cols-[72px_1fr_auto] items-center gap-x-4 gap-y-1 px-4 sm:px-5 py-4 bg-ink hover:bg-[#24282a] transition-colors duration-200"
              >
                <span className="hidden sm:block font-mono text-[11px] tracking-[1px] text-white/70">{doc.code}</span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-bold text-paper leading-snug">{doc.title}</span>
                  <span className="block font-mono text-[11px] tracking-[0.5px] text-white/70 mt-1">
                    {doc.category} · {doc.year} · {doc.size}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[1px] uppercase text-accent-soft group-hover:text-paper transition-colors">
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">PDF</span>
                  <span className="sr-only"> download {doc.title}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Documentation;
