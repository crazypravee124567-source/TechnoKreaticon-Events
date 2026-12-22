import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { useReveal, tilt, resetTilt } from '../../lib/motion'
import { durationHours, eventName, organisers, historyMilestones } from '../../lib/summit'

export default function About() {
  const root = useReveal()
  return <section id="about" data-section tabIndex={-1} className="wrap page about" ref={root}>
    <div className="about-copy">
      <div>
        <span className="eyebrow">About {eventName}</span>
        <h2 className="display">Meet <span>CyberZen</span></h2>
        <a className="social" href={organisers.instagram} target="_blank" rel="noopener noreferrer">
          @cyberzen_ppgit <ArrowUpRight size={17} /></a>
      </div>
      <div>
        <p className="ethos" data-split>What can your team build in {durationHours} hours?</p>
        <p>At {eventName}, teams from across Tamil Nadu work with mentors to solve a real problem in a single coding round. Each team shows the jury what it built.</p>
        <p>CyberZen, the student tech community at PPG Institute of Technology, runs the hackathon alongside coding competitions, AI workshops and cybersecurity events.</p>
      </div>
    </div>
    <details className="coordinators history">
      <summary>Our story <ChevronDown size={23} /></summary>
      <ol>{historyMilestones.map(([name, text]) =>
        <li className="glass" key={name} onPointerMove={tilt} onPointerLeave={resetTilt}>
          <h3>{name}</h3><p>{text}</p>
        </li>)}</ol>
    </details>
  </section>
}
