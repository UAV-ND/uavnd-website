import React from 'react';
import { Mail, Linkedin, Award, Calendar, Users, User } from 'lucide-react';
import jgImage from '../img/jg.jpeg';
import winstonImage from '../img/winston.jpeg';
import minjaeImage from '../img/minjae.png';
import enochImage from '../img/enoch.png';
import jessicaImage from '../img/jessica_headshot.png';
import batyrkhanImage from '../img/bat_headshot.png';
import annelieseImage from '../img/anneliese_kalman.png';
import SectionHeader from './SectionHeader';

type TeamMember = {
  name: string;
  role: string;
  major: string;
  year: string;
  location?: string;
  image?: string;
  bio?: string;
  linkedin: string;
  email: string;
};

const Team: React.FC = () => {
  const leadership: TeamMember[] = [
    {
      name: "Winston Tumbelaka",
      role: "Project Manager",
      major: "Electrical Engineering",
      year: "Junior",
      location: "Jakarta, Indonesia",
      image: winstonImage,
      bio: "Leading and managing the overall project and overseeing the progress of the team.",
      linkedin: "https://www.linkedin.com/in/winston-tumbelaka/",
      email: "wtumbel2@nd.edu"
    },
    {
      name: "Jonathan Granda Acaro",
      role: "Chief Technical Engineer",
      major: "CS & Spanish, Portuguese",
      year: "Senior",
      location: "Morristown, NJ",
      image: jgImage,
      bio: "Providing technical guidance and expertise in software development and hardware design for the team.",
      linkedin: "https://www.linkedin.com/in/jonathan-granda-acaro/",
      email: "jgrandaa@nd.edu"
    },
    {
      name: "Minjae Kim",
      role: "Director of R&D",
      major: "Electrical Engineering",
      year: "Senior",
      location: "Tamuning, GU",
      image: minjaeImage,
      bio: "Leading the research and development of the team and overseeing the technical projects.",
      linkedin: "https://www.linkedin.com/in/mjkim05/",
      email: "mkim26@nd.edu"
    },
    {
      name: "Enoch H. Lee",
      role: "Director of Growth & Expansion",
      major: "Electrical Engineering",
      year: "Junior",
      location: "Seattle, WA",
      image: enochImage,
      bio: "Leading growth and expansion, coordinating club communications and outreach across campus and online.",
      linkedin: "https://www.linkedin.com/in/enoch-hyo-gun-lee/",
      email: "elee26@nd.edu"
    },
    {
      name: "Batyrkhan Alimzhanov",
      role: "Corporate Relations & Funding Lead",
      major: "Aerospace Engineering",
      year: "Sophomore",
      image: batyrkhanImage,
      bio: "Leading corporate partnerships and funding efforts that sustain club projects and competitions.",
      linkedin: "https://www.linkedin.com/in/batyrkhana/",
      email: "balimzha@nd.edu"
    },
    {
      name: "Jessica Haro",
      role: "Social Media Manager",
      major: "Mechanical Engineering & Japanese",
      year: "Junior",
      location: "Plymouth, IN",
      image: jessicaImage,
      bio: "Leading social media presence and showcasing projects and team culture.",
      linkedin: "https://www.linkedin.com/in/jessica-haro-",
      email: "jharo@nd.edu"
    },
    {
      name: "Anneliese Kalman",
      role: "Social Media Manager",
      major: "Business Administration",
      year: "Senior",
      location: "Matthews, NC",
      image: annelieseImage,
      linkedin: "https://www.linkedin.com/in/anneliese-kalman-5b0113280/",
      email: "akalman01@saintmarys.edu"
    }
  ];

  const teams = [
    {
      name: "Electronic Systems",
      description: "Designing and building electronic systems, circuit boards, and hardware components for UAVs"
    },
    {
      name: "Vehicles Systems",
      description: "Developing airframe design, propulsion systems, and mechanical components"
    },
    {
      name: "Software Systems",
      description: "Creating flight control software, autonomous systems, and data processing applications"
    }
  ];

  return (
    <section id="team" className="section-padding grain bg-dark-surface">
      <div className="relative z-[2]">
        <SectionHeader
          index="04"
          label="CREW"
          title={<>Meet the<br />operators.</>}
          description="Students and faculty building the next generation of Notre Dame flight systems."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-line border border-line mb-14">
          {leadership.map((member, index) => (
            <article key={member.email} className="bg-ink p-6 hover:bg-[#24282a] transition-colors duration-300">
              <div className="flex items-start justify-between mb-4">
                <span className="font-mono text-[11px] text-white/90">
                  CREW.{String(index + 1).padStart(2, '0')}
                </span>
                <span className="font-mono text-[8px] tracking-[0.8px] uppercase text-accent-soft border border-accent/40 px-2 py-1 max-w-[55%] text-right leading-tight">
                  {member.role}
                </span>
              </div>

              <div className="w-full aspect-square overflow-hidden border border-line mb-4 bg-[#1c2022]">
                {member.image ? (
                  <img
                    src={member.image}
                    alt={`Portrait of ${member.name}, ${member.role}`}
                    className="w-full h-full object-cover saturate-[0.85] object-center"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-white/25"
                    aria-hidden="true"
                  >
                    <User className="w-[42%] h-[42%] stroke-[1.25]" />
                  </div>
                )}
              </div>

              <h4 className="text-[15px] font-bold text-paper mb-1">{member.name}</h4>
              <p className="font-mono text-[10px] text-white/90 mb-1">{member.major}</p>
              <p className="font-mono text-[11px] text-white/90 mb-3">
                {member.location ? `${member.year} · ${member.location}` : member.year}
              </p>
              {member.bio ? (
                <p className="font-mono text-[12px] leading-[1.7] text-white/95 mb-5">{member.bio}</p>
              ) : (
                <div className="mb-5" />
              )}

              <div className="flex gap-4">
                <a
                  href={`mailto:${member.email}`}
                  className="text-white hover:text-accent-soft transition-colors"
                  aria-label={`Email ${member.name}`}
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={member.linkedin}
                  className="text-white hover:text-accent-soft transition-colors"
                  aria-label={`${member.name} on LinkedIn`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="border border-line p-8 bg-arch-bg mb-14 text-center">
          <p className="font-mono text-[10px] tracking-[1px] text-accent-light mb-3">FACULTY ADVISOR</p>
          <h3 className="text-2xl font-bold text-paper mb-1">Professor Jane Cleland-Huang</h3>
          <p className="text-[14px] text-white/95 mb-4 max-w-xl mx-auto">
            Frank M. Freimann Professor of Computer Science and Department Chair, CSE
          </p>
          <div className="flex flex-wrap justify-center gap-5 font-mono text-[11px]">
            <a href="mailto:jhuang13@nd.edu" className="text-accent-soft hover:text-paper transition-colors">
              jhuang13@nd.edu
            </a>
            <a
              href="https://engineering.nd.edu/faculty/jane-cleland-huang/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-soft hover:text-paper transition-colors"
            >
              View Professor Cleland-Huang&apos;s profile
            </a>
          </div>
        </div>

        <p className="font-mono text-[11px] tracking-[1px] text-white/90 mb-5">SUBSYSTEM CELLS</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-line border border-line mb-14">
          {teams.map((team) => (
            <div key={team.name} className="bg-ink p-7 hover:bg-[#24282a] transition-colors">
              <div className="w-11 h-11 border border-line flex items-center justify-center text-accent mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="text-[16px] font-bold text-paper mb-2 uppercase tracking-tight">{team.name}</h4>
              <p className="font-mono text-[12px] leading-[1.7] text-white/95">{team.description}</p>
            </div>
          ))}
        </div>

        <div className="border border-line p-8 md:p-10 bg-ink">
          <h3 className="headline text-[clamp(28px,4vw,42px)] mb-4">Join the crew.</h3>
          <p className="text-[14px] text-white/95 max-w-2xl mb-8">
            Engineering, programming, design, or first-time builders — there is a place on the roster.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="border border-line p-5">
              <Calendar className="w-5 h-5 text-accent mb-3" />
              <h4 className="text-paper font-bold mb-1 text-sm uppercase">Weekly Meetings</h4>
              <p className="font-mono text-[12px] text-white/90">Mon–Wed · 5:30–9:00 PM</p>
            </div>
            <div className="border border-line p-5">
              <Users className="w-5 h-5 text-accent mb-3" />
              <h4 className="text-paper font-bold mb-1 text-sm uppercase">All Majors</h4>
              <p className="font-mono text-[12px] text-white/90">No experience required</p>
            </div>
            <div className="border border-line p-5">
              <Award className="w-5 h-5 text-accent mb-3" />
              <h4 className="text-paper font-bold mb-1 text-sm uppercase">Hands-on</h4>
              <p className="font-mono text-[12px] text-white/90">Real projects & competitions</p>
            </div>
          </div>
          <a href="#contact" className="btn-primary">Get Involved Today</a>
        </div>
      </div>
    </section>
  );
};

export default Team;
