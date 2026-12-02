// spec: specs/features/competitions.md
// seed: tests/agents/seed.spec.ts
import { test, competitionsTestConfig } from './fixtures';
import {
  SEEDED_BJJEIRE_OPEN,
  SEEDED_FINISHED_COMPETITION,
  SEEDED_FINISHED_LEADERBOARD,
  SEEDED_FINISHED_PODIUM,
  SEEDED_ONE_COMPETITOR_PODIUM,
} from './seeded';
import { squash } from '@squash/annotations';

test.use(competitionsTestConfig);

test.describe(
  'Competitions BJJ Éire finished competition UI acceptance',
  { tag: ['@competitions', '@ui', '@desktop', '@squash'] },
  () => {
    test(
      "visitor should see a finished competition's page with its results and no sign-up",
      {
        tag: ['@acceptance', '@bjjeire-competitions-on'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ bjjEireCompetitionPage }) => {
        await test.step('When a visitor opens the page of the competition "Acceptance Finished"', async () => {
          await bjjEireCompetitionPage.goTo(SEEDED_FINISHED_COMPETITION.slug);
        });

        await test.step('Then the registration status says "Finished"', async () => {
          await bjjEireCompetitionPage.expectRegistrationStatus(SEEDED_FINISHED_COMPETITION.badge);
        });

        await test.step('And the page says the competition has finished', async () => {
          await bjjEireCompetitionPage.expectRegistrationMessage(SEEDED_FINISHED_COMPETITION.sentence);
        });

        await test.step('And no sign-up link is offered', async () => {
          await bjjEireCompetitionPage.expectNoSignUpLink();
        });

        await test.step('And its Results section shows a recorded podium', async () => {
          await bjjEireCompetitionPage.expectResultsPodiumGold(
            SEEDED_FINISHED_COMPETITION.podiumDivision,
            SEEDED_FINISHED_COMPETITION.podiumGold,
          );
        });

        await test.step('And the "No results yet" message is not shown', async () => {
          await bjjEireCompetitionPage.expectNoEmptyResultsMessage();
        });
      },
    );

    test(
      "visitor should see a division's podium once the organiser records it",
      {
        tag: ['@acceptance', '@bjjeire-competitions-on'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ bjjEireCompetitionPage }) => {
        await test.step('Given the seeded finished competition with a recorded podium in that division', async () => {
          // The seed records the podium; nothing to set up.
        });

        await test.step('When a visitor opens `/competitions/acceptance-finished`', async () => {
          await bjjEireCompetitionPage.goTo(SEEDED_FINISHED_COMPETITION.slug);
        });

        await test.step("Then the division's podium shows the gold, silver and bronze medallists in that order", async () => {
          await bjjEireCompetitionPage.expectPodiumMedallists(
            SEEDED_FINISHED_COMPETITION.podiumDivision,
            SEEDED_FINISHED_PODIUM,
          );
        });

        await test.step('And each medallist shows their name, academy and affiliation and nothing private', async () => {
          await bjjEireCompetitionPage.expectPodiumRowsShowOnlyPublicDetails(
            SEEDED_FINISHED_COMPETITION.podiumDivision,
            SEEDED_FINISHED_PODIUM,
          );
        });
      },
    );

    test(
      'visitor should see academies and affiliations ranked by points',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ bjjEireCompetitionPage }) => {
        await test.step('Given the seeded finished competition with recorded podiums', async () => {
          // The seed records the podiums; nothing to set up.
        });

        await test.step('When a visitor opens `/competitions/acceptance-finished`', async () => {
          await bjjEireCompetitionPage.goTo(SEEDED_FINISHED_COMPETITION.slug);
        });

        await test.step('Then the academy ranking lists each academy with its points, highest first', async () => {
          await bjjEireCompetitionPage.expectAcademyRanking(SEEDED_FINISHED_LEADERBOARD.academyRanking);
        });

        await test.step("And the affiliation ranking adds those academies' points together under their affiliation", async () => {
          await bjjEireCompetitionPage.expectAffiliationRanking(SEEDED_FINISHED_LEADERBOARD.affiliationRanking);
        });
      },
    );

    test(
      'visitor should see the winning academy and affiliation once the competition is finished',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ bjjEireCompetitionPage }) => {
        await test.step('Given the seeded finished competition with recorded podiums', async () => {
          // The seed records the podiums; nothing to set up.
        });

        await test.step('When a visitor opens `/competitions/acceptance-finished`', async () => {
          await bjjEireCompetitionPage.goTo(SEEDED_FINISHED_COMPETITION.slug);
        });

        await test.step('Then the winners show the academy and the affiliation with the most points', async () => {
          await bjjEireCompetitionPage.expectWinners(SEEDED_FINISHED_LEADERBOARD.winners);
        });
      },
    );

    test(
      'visitor should be told a one-competitor division adds no team points',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ bjjEireCompetitionPage }) => {
        await test.step('When a visitor opens the page of the competition "Acceptance Finished"', async () => {
          await bjjEireCompetitionPage.goTo(SEEDED_FINISHED_COMPETITION.slug);
        });

        await test.step('Then the brown -94.3 kg podium shows Tadhg Quinn as gold', async () => {
          await bjjEireCompetitionPage.expectResultsPodiumGold(
            SEEDED_ONE_COMPETITOR_PODIUM.division,
            SEEDED_ONE_COMPETITOR_PODIUM.gold,
          );
        });

        await test.step('And it says only one competitor took part and no team points were added', async () => {
          await bjjEireCompetitionPage.expectPodiumNote(
            SEEDED_ONE_COMPETITOR_PODIUM.division,
            SEEDED_ONE_COMPETITOR_PODIUM.note,
          );
        });
      },
    );

    test(
      'visitor should see that results will follow before any division has finished',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ bjjEireCompetitionPage }) => {
        await test.step('Given the seeded `acceptance-open` competition with no recorded result', async () => {
          // The seed records no result for it; nothing to set up.
        });

        await test.step('When a visitor opens `/competitions/acceptance-open`', async () => {
          await bjjEireCompetitionPage.goTo(SEEDED_BJJEIRE_OPEN.slug);
        });

        await test.step('Then the Results section says results will appear as divisions finish', async () => {
          await bjjEireCompetitionPage.expectResultsToFollow();
        });

        await test.step('And no podium, ranking or winners are shown', async () => {
          await bjjEireCompetitionPage.expectNoPodiumRankingOrWinners();
        });
      },
    );
  },
);
