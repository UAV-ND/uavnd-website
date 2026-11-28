import React, { useState } from 'react';
import { Download, ExternalLink, BookOpen, Shield, FileText, FileCheck } from 'lucide-react';
import charterDoc from '../docs/uavnd_charter.pdf';
import constitutionDoc from '../docs/club_constitution__summer_sao_submission_.pdf';
import flyerDoc from '../docs/uavnd_flyer_final_2.0.pdf';
import tpDoc from '../docs/uavnd_tp__submission.pdf';
import safetyDoc from '../docs/uavnd_safety_handbook.pdf';
import SectionHeader from './SectionHeader';

const Documentation: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');

  const documents = [
    {
      id: 1,
      title: "AUVSI Technical Design Paper 2021",
      description: "2021 AUVSI Technical Design Paper — comprehensive technical documentation of our UAV systems and design specifications.",
      icon: ExternalLink,
      file: tpDoc,
      category: "Technical",
      size: "1.1MB"
    },
    {
      id: 2,
      title: "Safety Handbook",
      description: "2020-2021 Safety Manual — comprehensive safety guidelines and procedures for UAV operations and club activities.",
      icon: Shield,
      file: safetyDoc,
      category: "Safety",
      size: "170KB"
    },
    {
      id: 3,
      title: "Club Charter",
      description: "2020-2021 Club Charter — official charter document outlining the club's mission, structure, and governance.",
      icon: BookOpen,
      file: charterDoc,
      category: "Governance",
      size: "238KB"
    },
    {
      id: 4,
      title: "Club Constitution",
      description: "2020-2021 Club Constitution — constitutional document defining club rules, procedures, and member responsibilities.",
      icon: FileCheck,
      file: constitutionDoc,
      category: "Governance",
      size: "65KB"
    },
    {
      id: 5,
      title: "Club Advertisement",
      description: "2020-2021 Club Advertisement — informational flyer about UAV ND, our projects, and how to get involved.",
      icon: FileText,
      file: flyerDoc,
      category: "Information",
      size: "492KB"
    }
  ];

  const categories = [
    { name: "All", count: documents.length },
    { name: "Governance", count: documents.filter(doc => doc.category === "Governance").length },
    { name: "Safety", count: documents.filter(doc => doc.category === "Safety").length },
    { name: "Information", count: documents.filter(doc => doc.category === "Information").length },
    { name: "Technical", count: documents.filter(doc => doc.category === "Technical").length }
  ];

  const filtered = activeCategory === 'All'
    ? documents
    : documents.filter((d) => d.category === activeCategory);

  return (
    <section id="documentation" className="section-padding grain bg-arch-bg">
      <div className="relative z-[2]">
        <SectionHeader
          index="02"
          label="DOCUMENTATION"
          title={<>Club<br />resources.</>}
          description="Official documents, safety guidelines, and technical papers — available for download."
        />

        <div
          className="flex flex-wrap gap-[7px] mb-8"
          role="group"
          aria-label="Filter documents by category"
        >
          {categories.map((category) => {
            const pressed = activeCategory === category.name;
            return (
              <button
                key={category.name}
                type="button"
                aria-pressed={pressed}
                onClick={() => setActiveCategory(category.name)}
                className={`border px-[15px] py-[11px] font-mono text-[11px] tracking-[1px] transition-colors ${
                  pressed
                    ? 'bg-paper border-paper text-ink'
                    : 'border-line text-white/90 hover:border-white/50'
                }`}
              >
                {category.name.toUpperCase()} ({category.count})
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line border border-line">
          {filtered.map((doc, index) => {
            const Icon = doc.icon;
            return (
              <article key={doc.id} className="bg-ink p-6 hover:bg-[#24282a] transition-colors duration-300">
                <div className="flex items-start justify-between mb-5">
                  <div className="w-11 h-11 border border-line flex items-center justify-center text-accent-light">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-[9px] tracking-[1px] text-accent-light uppercase">
                    {doc.category}
                  </span>
                </div>

                <p className="font-mono text-[11px] text-white/90 mb-3">
                  DOC.{String(index + 1).padStart(2, '0')} · {doc.size}
                </p>
                <h3 className="text-[16px] font-bold text-paper mb-3 leading-snug">{doc.title}</h3>
                <p className="font-mono text-[12px] leading-[1.7] text-white/95 mb-6">{doc.description}</p>

                <a
                  href={doc.file}
                  download
                  className="inline-flex items-center justify-center w-full px-4 py-3 border border-accent-light/50 text-accent-soft hover:bg-accent/10 hover:text-white font-mono text-[10px] tracking-[1px] uppercase transition-colors"
                >
                  <Download className="w-3.5 h-3.5 mr-2" aria-hidden="true" />
                  Download {doc.title} PDF
                </a>
              </article>
            );
          })}
        </div>

        <div className="mt-14 border border-line p-8 bg-ink grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <p className="font-mono text-[10px] tracking-[1px] text-accent-light mb-3">NEED MORE?</p>
            <h3 className="headline text-[clamp(24px,3vw,36px)] mb-3">Ask leadership.</h3>
            <p className="text-[14px] text-white/95 mb-5 max-w-sm">
              Can&apos;t find what you need? Our leadership team can provide additional resources.
            </p>
            <a href="#contact" className="btn-primary">
              Contact Us
              <ExternalLink className="ml-2 w-4 h-4" aria-hidden="true" />
            </a>
          </div>
          <div>
            <p className="font-mono text-[10px] tracking-[1px] text-accent-light mb-3">REVISION CONTROL</p>
            <p className="text-[14px] text-white/95">
              Documents are updated periodically. Check back for the latest policies and procedures.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Documentation;
