import AffinitySection from "@/components/AffinitySection";
import PrepareSection from "@/components/PrepareSection";
import RolesSection from "@/components/RolesSection";
import ObjectiveSection from "@/components/ObjectiveSection";
import BattlefieldSection from "@/components/BattlefieldSection";
import GameOverview from "@/components/GameOverview";
import GameplaySection from "@/components/GameplaySection";
import HeroSection from "@/components/HeroSection";
import SectionNav from "@/components/SectionNav";

export default function Home() {
	return (
		<main>
			<HeroSection />
			<SectionNav />
			<GameOverview />
			<GameplaySection />
			<BattlefieldSection />
			<ObjectiveSection />
			<RolesSection />
			<AffinitySection />
			<PrepareSection />
		</main>
	);
}
