import React from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import HeroSection from "../components/home/HeroSection.jsx";
import FeaturedGames from "../components/home/FeaturedGames.jsx";
import FeaturedTournaments from "../components/home/FeaturedTournaments.jsx";
import UpcomingEvents from "../components/home/UpcomingEvents.jsx";
import RecentChampions from "../components/home/RecentChampions.jsx";
import TopTeams from "../components/home/TopTeams.jsx";
import StatsSection from "../components/home/StatsSection.jsx";
import RecentActivity from "../components/home/RecentActivity.jsx";
import CommunitySection from "../components/home/CommunitySection.jsx";

export function Home() {
  return (
    <PageTransition>
      <div className="flex flex-col gap-24 pb-20 overflow-hidden w-full">
        {/* Hero Section */}
        <HeroSection />

        {/* Featured Games */}
        <FeaturedGames />

        {/* Featured Tournaments */}
        <FeaturedTournaments />

        {/* Upcoming Events */}
        <UpcomingEvents />

        {/* Recent Champions */}
        <RecentChampions />

        {/* Split Grid for Leaderboard and Platform Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-7xl mx-auto w-full px-4 items-start">
          <TopTeams />
          <RecentActivity />
        </div>

        {/* Analytics Counter Cards */}
        <StatsSection />

        {/* Community Engagement Discord Panel */}
        <CommunitySection />
      </div>
    </PageTransition>
  );
}

export default Home;
