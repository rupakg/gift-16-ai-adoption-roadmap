import { gift, config } from "../lib/gift";
import { CAVEAT } from "../lib/roadmap.mjs";
import RoadMark from "../components/RoadMark";
import Roadmapper from "../components/Roadmapper";
import ShareButton from "../components/ShareButton";

export default function Page() {
  return (
    <>
      <section className="hero screen-only">
        <div className="hero-text">
          <p className="eyebrow">{config.seriesName}</p>
          <h1 className="fx-fade-rise">{gift.name.replace(" 30-60-90", "")} <span className="nowrap">30-60-90</span></h1>
          <p className="lead fx-fade-rise" style={{ ["--i" as string]: 1 }}>
            Answer six questions and get a three-month template for bringing AI tools into everyday work. Change it to fit, then print it.
          </p>
        </div>
        <RoadMark className="hero-art fx-fade-rise" />
      </section>
      <p className="notice screen-only" id="caveat">{CAVEAT}</p>
      <Roadmapper />
      <div className="screen-only"><ShareButton title={gift.name} /></div>
    </>
  );
}
