import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          Education <span>&amp;</span>
          <br /> achievements
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>B.Tech in Computer Science &amp; Engineering</h4>
                <h5>Parul Institute of Technology, Vadodara</h5>
              </div>
              <h3>2027</h3>
            </div>
            <p>
              2023 – 2027 • CGPA: 7.40/10.0. Relevant Coursework: Data Structures
              &amp; Algorithms, Database Management Systems, Object-Oriented
              Programming (Java), Operating Systems, and Computer Networks.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Winner – Project Competition</h4>
                <h5>International AI Summer School</h5>
              </div>
              <h3>WIN</h3>
            </div>
            <p>
              Recognized for developing an innovative AI-based project and
              awarded the Certificate of Global Competency.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Hackathon Participant</h4>
                <h5>Odoo × Parul University Hackathon</h5>
              </div>
              <h3>2026</h3>
            </div>
            <p>
              Participated in a 2-day hackathon, collaborating on a software
              solution and strengthening skills in software development,
              teamwork, and rapid problem-solving.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>AWS Certified Cloud Practitioner</h4>
                <h5>AWS Academy Cloud Foundations</h5>
              </div>
              <h3>CERT</h3>
            </div>
            <p>
              Completed AWS Academy Cloud Foundations, demonstrating
              foundational knowledge of cloud concepts and AWS services.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Data Analytics Job Simulation</h4>
                <h5>Deloitte (Forage)</h5>
              </div>
              <h3>SIM</h3>
            </div>
            <p>
              Successfully completed Deloitte&apos;s virtual job simulation in
              Forensic Technology &amp; Data Analysis.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
