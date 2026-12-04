// spec: specs/features/platform.md
// seed: tests/agents/seed.spec.ts
import { faker } from '@faker-js/faker';
import { test, platformTestConfig } from './fixtures';
import {
  SEEDED_ACADEMY_SUGGESTION,
  SEEDED_OPEN_COMPETITION,
  SEEDED_PUBLISHED_PRODUCT_NAMES,
  SEEDED_OPEN_WHITE_BELT_MALE_DIVISIONS,
  SEEDED_UPCOMING_BJJEIRE_COMPETITION_NAMES,
} from './seeded';
import { featureSwitchedOnGiven } from '@api/support';
import {
  ABOUT,
  COMPETITIONS,
  DIRECTORY_CLOSED,
  HOME_LANDING,
  OLD_DIRECTORY_LINKS,
  SHOP,
  PLATFORM_NAV_LINK_NAMES,
  RETIRED_DIRECTORY_LINK_NAMES,
} from '@ui/pages/platform/platform.constants';

test.use(platformTestConfig);

test.describe('Platform UI acceptance', { tag: ['@platform', '@ui', '@desktop'] }, () => {
  test.describe('with BJJ Éire competitions and merch switched on', () => {
    const givenSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions', 'Merch');

    test(
      'visitor should see Competitions, Shop and About in the navigation and no Gyms or Events',
      { tag: ['@smoke', '@acceptance', '@bjjeire-competitions-on', '@merch-on'] },
      async ({ platformPage }) => {
        await test.step('Given BJJ Éire competitions and merch are switched on', () => {
          givenSwitchedOn();
        });

        await test.step('When a visitor opens the home page', async () => {
          await platformPage.openHome();
        });

        await test.step('Then the header offers Competitions, Shop and About, in that order', async () => {
          await platformPage.expectHeaderLinks(PLATFORM_NAV_LINK_NAMES);
        });

        await test.step('And the header offers no Gyms and no Events link', async () => {
          await platformPage.expectHeaderWithoutLinks(RETIRED_DIRECTORY_LINK_NAMES);
          await platformPage.expectHeaderWithoutDirectoryLinks();
        });

        await test.step('And the footer quick links offer no Gyms and no Events link', async () => {
          await platformPage.expectFooterWithoutLinks(RETIRED_DIRECTORY_LINK_NAMES);
        });
      },
    );

    test(
      'visitor should reach Competitions and Shop from the closure page',
      { tag: ['@acceptance', '@bjjeire-competitions-on', '@merch-on'] },
      async ({ platformPage }) => {
        await test.step('Given BJJ Éire competitions and merch are switched on', () => {
          givenSwitchedOn();
        });

        await test.step('When a visitor opens `/gyms`', async () => {
          await platformPage.openOldDirectoryAddress('/gyms');
        });

        await test.step('And the visitor chooses the Competitions link', async () => {
          await platformPage.chooseClosureCompetitionsLink();
        });

        await test.step('Then the address is `/competitions`', async () => {
          await platformPage.expectAddress(COMPETITIONS.route);
        });

        await test.step('And going back returns to the closure page', async () => {
          await platformPage.goBack();
          await platformPage.expectAddress(DIRECTORY_CLOSED.route);
        });

        await test.step('And from there the Shop link opens `/shop`', async () => {
          await platformPage.chooseClosureShopLink();
          await platformPage.expectAddress(SHOP.route);
        });
      },
    );
  });

  test.describe('with BJJ Éire competitions switched on', () => {
    const givenCompetitionsSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');

    test(
      'visitor should land on Competitions when opening the home page',
      { tag: ['@acceptance', '@bjjeire-competitions-on'] },
      async ({ platformPage }) => {
        await test.step('Given BJJ Éire competitions are switched on', () => {
          givenCompetitionsSwitchedOn();
        });

        await test.step('When a visitor opens `/`', async () => {
          await platformPage.openHome();
        });

        await test.step('Then the address is `/competitions`', async () => {
          await platformPage.expectAddress(HOME_LANDING.route);
        });

        await test.step('And the main heading is "BJJ Competitions"', async () => {
          await platformPage.expectMainHeading(HOME_LANDING.heading);
        });
      },
    );

    test(
      'visitor should see only BJJ Éire competitions on Competitions, with no search',
      { tag: ['@acceptance', '@bjjeire-competitions-on'] },
      async ({ platformPage }) => {
        await test.step('Given BJJ Éire competitions are switched on', () => {
          givenCompetitionsSwitchedOn();
        });

        await test.step('When a visitor opens Competitions', async () => {
          await platformPage.openCompetitions();
        });

        await test.step('Then the seeded upcoming BJJ Éire competitions are listed, earliest first', async () => {
          await platformPage.expectCompetitionNames(SEEDED_UPCOMING_BJJEIRE_COMPETITION_NAMES);
        });

        await test.step('And there is no search box', async () => {
          await platformPage.expectNoSearchBox();
        });

        await test.step("And no card links to another organiser's website", async () => {
          await platformPage.expectNoExternalCardLinks();
        });
      },
    );

    test.describe('with a signed-in account holder who has a complete profile', () => {
      test.use({ accountProfile: { gender: 'MALE', belt: 'WHITE', dateOfBirth: '1990-01-01' } });

      test(
        'visitor should still sign up for a BJJ Éire competition from Competitions',
        { tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'] },
        async ({ account, platformPage }) => {
          await test.step('Given BJJ Éire competitions are switched on', () => {
            givenCompetitionsSwitchedOn();
          });

          await test.step('And an account holder with a complete profile is signed in', async () => {
            await platformPage.startSignedIn(account.session);
          });

          await test.step('When they open Competitions and choose `acceptance-open`', async () => {
            await platformPage.openCompetitions();
            await platformPage.chooseCompetition(SEEDED_OPEN_COMPETITION.name);
          });

          await test.step('And they choose Sign up', async () => {
            await platformPage.chooseSignUp();
          });

          // Nothing on the sign-up page is submitted: a sign-up takes a seeded place for good.
          await test.step('Then the sign-up page for `acceptance-open` opens with its eligible divisions', async () => {
            await platformPage.expectSignUpWithDivisions(
              SEEDED_OPEN_COMPETITION.name,
              SEEDED_OPEN_WHITE_BELT_MALE_DIVISIONS,
            );
          });
        },
      );
    });

    test.describe('with a signed-in account holder who has a complete profile and no academy', () => {
      test.use({ accountProfile: { gender: 'MALE', belt: 'WHITE', dateOfBirth: '1990-01-01' } });

      test(
        'account holder should be offered academy names other competitors used, and save one',
        { tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'] },
        async ({ account, platformPage }) => {
          await test.step('Given BJJ Éire competitions are switched on', () => {
            givenCompetitionsSwitchedOn();
          });

          await test.step('And an account holder is signed in', async () => {
            await platformPage.startSignedIn(account.session);
          });

          await test.step('When they open their profile and type the first letters of a seeded academy name', async () => {
            await platformPage.openProfile();
            await platformPage.typeAcademyLetters(SEEDED_ACADEMY_SUGGESTION.letters);
          });

          await test.step('And they choose that suggestion', async () => {
            await platformPage.chooseAcademySuggestion(SEEDED_ACADEMY_SUGGESTION.name);
          });

          await test.step('And they save', async () => {
            await platformPage.saveProfile();
          });

          // The suggestion list closes once one is chosen, so "offered" is read as the field holding the seeded name that
          // only that suggestion could have filled in from the first letters.
          await test.step('Then the suggestion is offered', async () => {
            await platformPage.expectAcademyFieldHolds(SEEDED_ACADEMY_SUGGESTION.name);
          });

          await test.step('And the profile shows that academy name after a reload', async () => {
            await platformPage.reloadProfile();
            await platformPage.expectProfileAcademy(SEEDED_ACADEMY_SUGGESTION.name);
          });
        },
      );

      test(
        'account holder should save an academy name of their own that nobody has used',
        { tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'] },
        async ({ account, platformPage }) => {
          const ownAcademyName = `Unused Academy ${faker.string.alphanumeric({ length: 12, casing: 'upper' })}`;

          await test.step('Given BJJ Éire competitions are switched on', () => {
            givenCompetitionsSwitchedOn();
          });

          await test.step('And an account holder is signed in', async () => {
            await platformPage.startSignedIn(account.session);
          });

          await test.step('When they open their profile, type a unique academy name and save', async () => {
            await platformPage.openProfile();
            await platformPage.typeAcademyName(ownAcademyName);
            await platformPage.saveProfile();
          });

          await test.step('Then the profile shows that exact name after a reload', async () => {
            await platformPage.reloadProfile();
            await platformPage.expectProfileAcademy(ownAcademyName);
          });

          await test.step('And no gym directory choice is offered', async () => {
            await platformPage.expectOnlyTypedOrNoAcademyChoices();
          });
        },
      );
    });
  });

  test.describe('with merch switched on', () => {
    const givenMerchSwitchedOn = featureSwitchedOnGiven('Merch');

    test(
      'visitor should see only BJJ Éire merch on Shop, with no store list or search',
      { tag: ['@acceptance', '@merch-on'] },
      async ({ platformPage }) => {
        await test.step('Given merch is switched on', () => {
          givenMerchSwitchedOn();
        });

        await test.step('When a visitor opens Shop', async () => {
          await platformPage.openShop();
        });

        await test.step('Then the main heading is "Shop"', async () => {
          await platformPage.expectMainHeading(SHOP.heading);
        });

        await test.step('And the seeded published products are listed', async () => {
          await platformPage.expectMerchProducts(SEEDED_PUBLISHED_PRODUCT_NAMES);
        });

        await test.step('And there is no store card and no search box', async () => {
          await platformPage.expectNoStoreCards();
          await platformPage.expectNoStoresSearchBox();
        });
      },
    );

    test(
      'visitor should see Shop without the old search when following an old Shop search link',
      { tag: ['@acceptance', '@merch-on'] },
      async ({ platformPage }) => {
        await test.step('Given merch is switched on', () => {
          givenMerchSwitchedOn();
        });

        await test.step('When a visitor opens `/shop?search=aran`', async () => {
          await platformPage.openShopWithOldSearch();
        });

        await test.step('Then the address is `/shop` with no query', async () => {
          await platformPage.expectAddress(SHOP.route);
        });

        await test.step('And the main heading is "Shop"', async () => {
          await platformPage.expectMainHeading(SHOP.heading);
        });

        await test.step('And no error is shown', async () => {
          await platformPage.expectNoErrorPage();
        });
      },
    );
  });

  // These journeys need no flag from the environment's API: the browser pins the links they follow.
  test.describe('without a feature flag', () => {
    for (const { label, address } of OLD_DIRECTORY_LINKS) {
      test(
        `visitor should land on the closure page when following an old directory link ${label}`,
        { tag: ['@acceptance'] },
        async ({ platformPage }) => {
          await test.step(`When a visitor opens ${address}`, async () => {
            await platformPage.openOldDirectoryAddress(address);
          });

          await test.step('Then the address is `/directory-closed`', async () => {
            await platformPage.expectAddress(DIRECTORY_CLOSED.route);
          });

          await test.step('And the main heading is "The BJJ Éire directory has closed"', async () => {
            await platformPage.expectMainHeading(DIRECTORY_CLOSED.heading);
          });

          await test.step('And the page links to Competitions and to Shop', async () => {
            await platformPage.expectClosureLinksToCompetitionsAndShop();
          });

          await test.step('And no error page is shown', async () => {
            await platformPage.expectNoErrorPage();
          });
        },
      );
    }

    test(
      'visitor should return to the page before an old directory link when going back',
      { tag: ['@acceptance'] },
      async ({ platformPage }) => {
        await test.step('When a visitor opens About', async () => {
          await platformPage.openAbout();
        });

        await test.step('And the visitor opens `/gyms`', async () => {
          await platformPage.openOldDirectoryAddress('/gyms');
        });

        await test.step('And the visitor goes back', async () => {
          await platformPage.goBack();
        });

        await test.step('Then the address is `/about`', async () => {
          await platformPage.expectAddress(ABOUT.route);
        });
      },
    );
  });
});
