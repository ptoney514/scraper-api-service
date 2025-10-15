/**
 * TourneyMachine Scraper Example
 *
 * Demonstrates scraping tournament data from TourneyMachine
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000';

async function scrapeTournament(tournamentId, teamName = null) {
  console.log('🏀 TourneyMachine Tournament Scraper\n');

  const tournamentUrl = `https://tourneymachine.com/Public/Results/Tournament.aspx?IDTournament=${tournamentId}`;

  console.log(`📍 Tournament URL: ${tournamentUrl}\n`);

  try {
    // Create scraping job
    const { data: job } = await axios.post(`${API_URL}/api/scrape`, {
      url: tournamentUrl,
      config: {
        selectors: {
          // Adjust these selectors based on actual page structure
          tournamentName: 'h1.tournament-name',
          divisions: '.division-item',
          teams: '.team-name',
          games: '.game-row',
          venues: '.venue-name'
        },
        waitFor: 'body', // Wait for page load
        screenshot: false // Set to true if you want screenshots
      }
    });

    console.log(`✅ Job created: ${job.jobId}\n`);

    // Poll for completion
    let status = 'waiting';
    while (status !== 'completed' && status !== 'failed') {
      await new Promise(resolve => setTimeout(resolve, 3000));

      const { data } = await axios.get(`${API_URL}/api/jobs/${job.jobId}`);
      status = data.status;

      console.log(`⏳ Status: ${status} | Progress: ${data.progress || 0}%`);
    }

    if (status === 'failed') {
      console.error('❌ Job failed');
      return null;
    }

    // Get results
    const { data: results } = await axios.get(`${API_URL}/api/jobs/${job.jobId}/results`);

    console.log('\n✅ Scraping completed!\n');

    // Process results
    if (results.results.length > 0) {
      const tournamentData = results.results[0].data;

      console.log('📊 Tournament Data:');
      console.log('==================\n');

      // Tournament name
      if (tournamentData.tournamentName?.[0]?.text) {
        console.log(`Tournament: ${tournamentData.tournamentName[0].text}\n`);
      }

      // Teams
      if (tournamentData.teams && tournamentData.teams.length > 0) {
        console.log(`Teams Found: ${tournamentData.teams.length}`);
        tournamentData.teams.forEach((team, i) => {
          console.log(`  ${i + 1}. ${team.text}`);
        });
        console.log();
      }

      // If searching for specific team
      if (teamName && tournamentData.teams) {
        const foundTeam = tournamentData.teams.find(t =>
          t.text?.toLowerCase().includes(teamName.toLowerCase())
        );

        if (foundTeam) {
          console.log(`\n🎯 Found Team: ${foundTeam.text}`);
          if (foundTeam.href) {
            console.log(`   Link: ${foundTeam.href}`);
          }
        } else {
          console.log(`\n⚠️  Team "${teamName}" not found`);
        }
      }

      // Games
      if (tournamentData.games && tournamentData.games.length > 0) {
        console.log(`\nGames: ${tournamentData.games.length} scheduled`);
      }

      // Venues
      if (tournamentData.venues && tournamentData.venues.length > 0) {
        console.log(`\nVenues:`);
        tournamentData.venues.forEach((venue, i) => {
          console.log(`  ${i + 1}. ${venue.text}`);
        });
      }

      return tournamentData;
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Example usage
async function main() {
  // Replace with actual tournament ID
  const tournamentId = 'h20251008044512317ed98f587fa0a44';
  const teamToFind = '8th Express United';

  const data = await scrapeTournament(tournamentId, teamToFind);

  if (data) {
    console.log('\n💾 Full data available for export');
    // You could save this to a file or database
  }
}

main().catch(console.error);
