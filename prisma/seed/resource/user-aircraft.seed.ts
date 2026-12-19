import { Prisma } from '../../client/client';

const RICK = 'fcf6f4bc-290d-43a9-843c-409cd47e143d';
const VERA = '3b56438e-b8c9-4c82-b23e-5897aab2b662';

type CheckIn = {
  id: string;
  userId: string;
  aircraftId: string;
  flightId: string;
  checkedInAt: string;
};

// A row for every flight its captain checked in on (see aircrafts.seed.ts / flights.seed.ts)
const checkIns: CheckIn[] = [
  {
    id: '2c9dc2ab-41c6-49c9-9776-1e3ed8e2fb1c',
    userId: RICK,
    aircraftId: 'cfedcfae-6e80-4801-8a89-12b2430c908b', // D-AIML
    flightId: 'b88f1c0d-3a55-4ce0-9f7b-1c2d3e4f5a6b', // LH880 InCruise
    checkedInAt: '2026-01-01 08:30',
  },
  {
    id: 'c0958a49-b1c2-4cb4-b567-69afe9d17d21',
    userId: RICK,
    aircraftId: '6c48d613-6582-49de-afbb-89fdc7cac0b7', // N718AN
    flightId: '23da8bc9-a21b-4678-b2e9-1151d3bd15ab', // AAL4905 Closed
    checkedInAt: '2026-01-01 11:45',
  },
  {
    id: 'c14519f8-33d9-46f2-b718-8ffeed4f3054',
    userId: RICK,
    aircraftId: 'e7c6c5e3-84ff-4c5b-a40c-79f178c5b379', // N720AN
    flightId: 'b3899775-278e-4496-add1-21385a13d93e', // AAL4908 CheckedIn
    checkedInAt: '2026-01-01 11:46',
  },
  {
    id: '72c146bc-deff-48ae-99d1-157b1ed39fc5',
    userId: RICK,
    aircraftId: 'a2f425e0-2db0-4d8f-8c4c-b3a95d51eb24', // N721AN
    flightId: '05986dd3-ff01-4112-ad35-ecd85db05c77', // AAL4909 BoardingStarted
    checkedInAt: '2026-01-01 11:47',
  },
  {
    id: '4bb5fc2c-4ea9-40b8-bf72-5b7935fe1bf2',
    userId: RICK,
    aircraftId: 'ffe14007-9147-40a1-a228-573c9c87a2e7', // N722AN
    flightId: 'f14a2141-4737-4622-a387-40513ff3baf1', // AAL4910 BoardingFinished
    checkedInAt: '2026-01-01 11:48',
  },
  {
    id: '80ac6e4c-4543-4af2-b278-87eecedb0e94',
    userId: RICK,
    aircraftId: '0fad1757-d650-4a52-b047-f29e9ea5c067', // N723AN
    flightId: '7105891a-8008-4b47-b473-c81c97615ad7', // AAL4911 TaxiingOut
    checkedInAt: '2026-01-01 11:49',
  },
  {
    id: '0910ecea-40a0-42b6-ab50-3f0903e7a27d',
    userId: RICK,
    aircraftId: '8694eb6d-83e4-4f24-8a72-b67523b4d6bf', // N724AN
    flightId: '2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d', // AAL4912 InCruise
    checkedInAt: '2026-01-01 11:50',
  },
  {
    id: '13d8ef3f-525c-4349-a7fb-4ba45fc150e9',
    userId: RICK,
    aircraftId: 'a10c21e3-3ac1-4265-9d12-da9baefa2d98', // N78881
    flightId: '04be266c-df78-4bec-9f50-281cc02ce7f2', // AAL4913 TaxiingIn
    checkedInAt: '2026-01-01 11:51',
  },
  {
    id: '3407c33e-39fd-4312-81ac-d7a8d3b46db0',
    userId: RICK,
    aircraftId: '3c3f3402-cdb1-4716-9e02-1fe3df12e0e4', // N725AN
    flightId: '17d2f703-957d-4ad1-a620-3c187a70c26a', // AAL4914 OnBlock
    checkedInAt: '2026-01-01 11:52',
  },
  {
    id: '8717a6fc-3107-4bf9-b657-e9110369d39a',
    userId: RICK,
    aircraftId: '8f27ca75-01e0-4a3f-bcf2-f838e02b9af9', // N726AN
    flightId: '5aada8ba-60c1-4e93-bcee-b59a7c555fdd', // AAL4915 OffboardingStarted
    checkedInAt: '2026-01-01 11:53',
  },
  {
    id: '5f6e138c-573f-41bb-80cc-308fa5995b84',
    userId: RICK,
    aircraftId: '69811511-fa34-4837-ab5d-dd480aeab8b6', // N727AN
    flightId: '38644393-deee-434d-bfd1-7242abdbc4e1', // AAL4916 OffboardingFinished
    checkedInAt: '2026-01-01 11:54',
  },
  {
    id: '9286a78e-333a-4dc5-ac7d-072d0231918d',
    userId: RICK,
    aircraftId: '30a0d850-5440-436d-95a2-fa8fdc79f715', // N728AN
    flightId: 'd085c107-308d-48e6-9c93-beca6552a8a3', // AAL4917 Closed, repositioned to KJFK since
    checkedInAt: '2026-01-01 11:55',
  },
  {
    id: 'fe2e2b4b-8e49-458a-b3d5-47710715bd1d',
    userId: RICK,
    aircraftId: '7e059d96-260c-44e3-a08c-a216cb76398b', // N729AN
    flightId: '5f2c6e3d-9b4a-4d18-8e72-1a3c9f5b8d04', // AAL4918 OffboardingFinished
    checkedInAt: '2026-01-01 11:56',
  },
  {
    id: '7a5d1493-5ec9-4085-8814-4a9c9c5b731b',
    userId: RICK,
    aircraftId: 'b0ea1829-61ea-4b50-8bf6-bfccfb4fe5c7', // N730AN
    flightId: '7d8a3c91-5e62-4b41-9c08-2f6b1d7e3a45', // AAL4919 OffboardingFinished
    checkedInAt: '2026-01-01 11:57',
  },
  {
    id: 'a0e96454-1ced-4bbe-af20-d8c67556186d',
    userId: RICK,
    aircraftId: '5637d186-d9e4-45e4-9940-ae6f6552c9ae', // D-AIMH
    flightId: 'd5e8f1a2-3b4c-4d5e-9f6a-7b8c9d0e1f2a', // LH103 TaxiingIn
    checkedInAt: '2026-01-01 11:58',
  },
  {
    id: '74ed25fc-51fd-4b0b-8ee0-af97a8f7e88f',
    userId: RICK,
    aircraftId: 'ed7ed4bb-95ff-4e79-9331-11212ef727ec', // D-AIMG
    flightId: '1e9f4176-188f-41a5-a9d1-25a96579f46d', // LH102 InCruise, diverting
    checkedInAt: '2026-01-01 11:59',
  },
  {
    id: '63f09c38-8ac0-49fb-9c3a-65ad5e97f7c6',
    userId: RICK,
    aircraftId: 'b84e4c67-7565-4846-84c4-ab8215308fbd', // D-AIMD
    flightId: '48760636-9520-4863-b32f-f3618556feb7', // LH40 Closed
    checkedInAt: '2026-01-01 16:40',
  },
  {
    id: '90930016-2a96-46a5-865a-16f659049ea4',
    userId: RICK,
    aircraftId: '7d27a031-5abb-415f-bde5-1aa563ad394e', // D-AIDA
    flightId: 'a7cd765c-8dcf-40b6-99a5-dae4a5c974b6', // DE1014 CheckedIn
    checkedInAt: '2026-01-02 08:00',
  },
  {
    id: 'd48c861d-80e8-4ff0-b491-52fa65dc7bf9',
    userId: RICK,
    aircraftId: '7d27a031-5abb-415f-bde5-1aa563ad394e', // D-AIDA
    flightId: '92abe9b3-0986-4dc2-9d93-50eadaa73e70', // DE1015 BoardingStarted
    checkedInAt: '2026-01-02 08:01',
  },
  {
    id: 'd2dcd7c6-9a20-4830-b608-b44059b2d864',
    userId: RICK,
    aircraftId: '54ae8e50-8712-40be-b4af-d22633b0956f', // F-GKXA
    flightId: 'e847e79d-5ce7-4f54-9270-74f8fa4a57ea', // AF1019 BoardingStarted
    checkedInAt: '2026-01-02 08:02',
  },
  {
    id: 'e04e0325-f3ac-47f7-9701-3880db8a1bee',
    userId: RICK,
    aircraftId: 'a9b9205d-53b1-4eec-bb24-548a12159997', // D-AIMF
    flightId: 'd4a25ef2-39cf-484c-af00-a548999e8699', // LH43 OffboardingFinished
    checkedInAt: '2026-01-03 03:00',
  },
  {
    id: 'da907af6-76f0-41e7-8bc3-9b491c0e3ee8',
    userId: VERA,
    aircraftId: 'b84e4c67-7565-4846-84c4-ab8215308fbd', // D-AIMD
    flightId: 'e9f9f5db-955b-445f-a72a-96d010d28d7f', // LH404 Closed
    checkedInAt: '2026-01-03 09:00',
  },
  {
    id: '03eae842-d3ad-455d-8c94-67ac6a426253',
    userId: RICK,
    aircraftId: '785bdfda-291a-4c11-a5d9-b57b5c0b8e5e', // D-AIMK
    flightId: '7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67', // LH83 BoardingStarted
    checkedInAt: '2026-01-07 08:00',
  },
  {
    id: '77da3d60-0dff-4601-8de6-9de81cacb505',
    userId: RICK,
    aircraftId: 'a10c21e3-3ac1-4265-9d12-da9baefa2d98', // N78881
    flightId: 'd2601432-e8cb-4018-8cee-f24aaaa29ca5', // AAL2018 BoardingStarted
    checkedInAt: '2026-06-02 08:00',
  },
  {
    id: '2a7ddd26-b071-4da0-b6f3-3ed157c9eed0',
    userId: RICK,
    aircraftId: '3fbb0d1e-1c05-4d3d-9a08-6b0d5a1f7e42', // N767CX
    flightId: 'dc20c7ff-114e-42be-86cc-34fd90b71b35', // AAL2019 BoardingStarted
    checkedInAt: '2026-06-02 08:01',
  },
  {
    id: 'ab9d879d-4e48-4eb4-84e8-975351eed074',
    userId: RICK,
    aircraftId: 'b2f5c1d4-9e3a-4c77-8a61-5d0f2b7e9c44', // LX-VCA
    flightId: '6a1e9b4f-7c23-4da6-8f58-0b3d4e6a7c19', // CV2015 CheckedIn
    checkedInAt: '2026-06-02 08:02',
  },
];

export async function loadUserAircraft(
  tx: Prisma.TransactionClient,
): Promise<void> {
  await tx.userAircraft.createMany({
    data: checkIns.map(({ checkedInAt, ...checkIn }) => ({
      ...checkIn,
      createdAt: new Date(checkedInAt),
    })),
  });
}
