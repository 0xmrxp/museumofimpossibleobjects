// Museum home page with playable exhibits and collection preview.
import { GravityReversalRoom } from "@/components/exhibits/GravityReversalRoom";
import { PenroseStaircase } from "@/components/exhibits/PenroseStaircase";
import { exhibitCatalog } from "@/lib/exhibits/catalog";

// Compose the public museum entrance around the live Gravity Reversal Room.
export default function HomePage() {
  return (
    <main>
      <header className="siteHeader">
        <a className="brand" href="#top" aria-label="Museum home">
          <span className="brandMark" aria-hidden="true" />
          <span>Museum of Impossible Objects</span>
        </a>
        <nav className="siteNav" aria-label="Primary">
          <a href="#exhibit">Exhibit</a>
          <a href="#collection">Collection</a>
          <a href="#howItWorks">How it works</a>
        </nav>
        <a className="headerAction" href="#exhibit">
          Enter museum
        </a>
      </header>

      <section className="hero" id="top">
        <p className="eyebrow">A MUSEUM FOR ORDINARY OBJECTS</p>
        <h1>
          Bring an ordinary object.
          <span>Leave with an impossible exhibit.</span>
        </h1>
        <div className="heroFooter">
          <p>
            Play with a paradox. Guess how it works. Reveal the perception trick and the
            physics principle behind it.
          </p>
          <a className="primaryButton heroButton" href="#exhibit">
            Visit the exhibits
          </a>
        </div>
      </section>

      <div id="exhibit" className="exhibitAnchor">
        <GravityReversalRoom />
      </div>

      <div id="penroseExhibit" className="exhibitAnchor exhibitSpacing">
        <PenroseStaircase />
      </div>

      <section className="collection" id="collection">
        <div className="sectionHeader">
          <p className="eyebrow">FIRST COLLECTION</p>
          <h2>Six ways to break one rule</h2>
          <p>
            Each exhibit begins with a familiar object and changes one physical or
            perceptual assumption.
          </p>
        </div>

        <div className="collectionGrid">
          {exhibitCatalog.map((exhibit) => (
            <article className="collectionCard" key={exhibit.id}>
              <div className="cardMeta">
                <span>{exhibit.number}</span>
                <span>{exhibit.status === "open" ? "OPEN" : "COMING SOON"}</span>
              </div>
              <h3>{exhibit.title}</h3>
              <p>{exhibit.principle}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="howItWorks" id="howItWorks">
        <div className="sectionHeader">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2>Vision proposes. The museum verifies.</h2>
        </div>
        <div className="stepsGrid">
          <article>
            <span>01</span>
            <h3>Understand the object</h3>
            <p>
              A vision model reads the object its function its materials and the
              physical assumptions attached to it.
            </p>
          </article>
          <article>
            <span>02</span>
            <h3>Validate the exhibit</h3>
            <p>
              The model proposes a bounded specification. Deterministic software
              validates every value before rendering.
            </p>
          </article>
          <article>
            <span>03</span>
            <h3>Play and reveal</h3>
            <p>
              Visitors test the illusion guess the mechanism and open a cited
              explanation of the principle.
            </p>
          </article>
        </div>
      </section>

      <footer className="siteFooter">
        <span>Museum of Impossible Objects</span>
        <span>Built for the Nebius AI Builder Hackathon</span>
      </footer>
    </main>
  );
}
