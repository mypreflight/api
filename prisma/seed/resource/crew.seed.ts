import { CrewRole, Prisma } from '../../client/client';

type Employer = {
  operatorId: string;
  emailDomain: string;
};

type SeededCrew = {
  id: string;
  name: string;
  email: string;
  operatorId: string;
  role: CrewRole;
  createdAt: Date;
};

const lot: Employer = {
  operatorId: '1d85d597-c3a1-43cf-b888-10d674ea7a46',
  emailDomain: 'lot.com',
};
const american: Employer = {
  operatorId: '1f630d38-ad24-47cc-950b-3783e71bbd10',
  emailDomain: 'americanairlines.com',
};
const lufthansa: Employer = {
  operatorId: '40b1b34e-aea1-4cec-acbe-f2bf97c06d7d',
  emailDomain: 'lufthansa.com',
};

function crew(
  employer: Employer,
  role: CrewRole,
  id: string,
  name: string,
): SeededCrew {
  const [first, last] = name.toLowerCase().split(' ');

  return {
    id,
    name,
    email: `${first}.${last}@${employer.emailDomain}`,
    operatorId: employer.operatorId,
    role,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  };
}

const lotCrew = [
  crew(
    lot,
    CrewRole.fo,
    '22772d9d-5e77-4e6a-9f82-b5329440febe',
    'Piotr Lewandowski',
  ),
  crew(
    lot,
    CrewRole.pu,
    '99d37979-dd64-47e2-9517-ebffe3984124',
    'Marek Zielinski',
  ),
  crew(lot, CrewRole.fa, 'f96c4581-a3a5-48c5-a3d0-f628ba05fc22', 'Anna Nowak'),
];

const jamesCarter = crew(
  american,
  CrewRole.fo,
  '447c5e6d-0e88-4362-ab12-285677d5bbd3',
  'James Carter',
);
const danielHughes = crew(
  american,
  CrewRole.fo,
  '3386268e-9b4f-4fe0-bd4a-668ed0a3bc9c',
  'Daniel Hughes',
);
const susanBrooks = crew(
  american,
  CrewRole.pu,
  'f4fde12f-64c6-40a4-9e89-ccca6d652101',
  'Susan Brooks',
);
const karenMitchell = crew(
  american,
  CrewRole.pu,
  'a5823272-d5b6-45c5-a2e6-610cc1837b3d',
  'Karen Mitchell',
);
const americanCabin = [
  crew(
    american,
    CrewRole.fa,
    '6a0ecac2-4771-422b-8de2-5936c2546341',
    'Emily Ross',
  ),
  crew(
    american,
    CrewRole.fa,
    '2bd7218a-fe4c-4cc2-95fd-96b18a340dc4',
    'Olivia Bennett',
  ),
  crew(
    american,
    CrewRole.fa,
    '49654fa2-c128-4745-b3e7-cfa36328ad9e',
    'Laura Chen',
  ),
  crew(
    american,
    CrewRole.fa,
    'dbb6d402-3849-4fae-a6aa-0d43dbadffdd',
    'Megan Foster',
  ),
  crew(
    american,
    CrewRole.fa,
    'b1450f80-47a6-484e-a03b-160eeb0ca8ab',
    'Rachel Kim',
  ),
  crew(
    american,
    CrewRole.fa,
    '58382bc5-9fc8-44f1-aeba-1eaa02ff6ab6',
    'Jessica Ward',
  ),
];
const americanCrew = [
  jamesCarter,
  danielHughes,
  susanBrooks,
  karenMitchell,
  ...americanCabin,
];

const matthiasBecker = crew(
  lufthansa,
  CrewRole.cpt,
  '2e642e46-d9e8-419d-ab0f-5f02c0ff6edc',
  'Matthias Becker',
);
const stefanHoffmann = crew(
  lufthansa,
  CrewRole.cpt,
  '283f65b8-50e9-4bbf-93db-6df403fa034f',
  'Stefan Hoffmann',
);
const juliaSchneider = crew(
  lufthansa,
  CrewRole.fo,
  '3fcd5330-487f-459e-809c-b6ccba515bab',
  'Julia Schneider',
);
const felixWagner = crew(
  lufthansa,
  CrewRole.fo,
  'a92390b4-7664-435d-a3a9-f0d85452258d',
  'Felix Wagner',
);
const lenaFischer = crew(
  lufthansa,
  CrewRole.fo,
  '4f1b9c6f-fef4-4292-a025-b2210499e044',
  'Lena Fischer',
);
const jonasWeber = crew(
  lufthansa,
  CrewRole.fo,
  '885e46ce-1fd3-4a18-8013-07dfeac24906',
  'Jonas Weber',
);
const claudiaRichter = crew(
  lufthansa,
  CrewRole.pu,
  '7272bb7e-49be-4f0d-b929-a29bc55afd7d',
  'Claudia Richter',
);
const thomasKlein = crew(
  lufthansa,
  CrewRole.pu,
  '821b5148-a320-4215-b605-b146bf848f92',
  'Thomas Klein',
);
const sabineWolf = crew(
  lufthansa,
  CrewRole.pu,
  'b14864ba-5665-4081-ad3a-5d79b9cd1a73',
  'Sabine Wolf',
);
const lufthansaCabin = [
  crew(
    lufthansa,
    CrewRole.fa,
    '525b18ff-f1db-49d8-992b-be2a6e6512ce',
    'Anna Schulz',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '5b562a85-00d0-4f8a-b04c-3b754280c317',
    'Lukas Braun',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '50eda1de-8acd-4505-b30a-4455b77fe062',
    'Marie Zimmermann',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '156fe894-8f20-48aa-8696-910d81279ccd',
    'Paul Hartmann',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '82cc67cb-586a-473c-ad87-54d1c82f7a37',
    'Laura Koch',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '06376ed2-2d43-4541-a453-63c95d0c1c33',
    'Tim Lange',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    'a6d577a8-c3cb-44ce-9513-5665f6ffbcde',
    'Sophie Krause',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    'b76218af-92e2-4733-bf76-32c184c43b2f',
    'Jan Schmitt',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '932c3312-0652-42ce-a662-6d28b15e793c',
    'Hannah Werner',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '156d0b6a-4310-4da1-a6b8-7769649fc7bd',
    'Niklas Meier',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    'c60d487c-4b72-4df5-aacd-9c0825b6ab94',
    'Lea Lehmann',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '00fce8f6-b8ec-44fa-a2e1-01a21d626f7b',
    'David Schmid',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '6dab434e-df93-479c-8d78-315f63f8d526',
    'Emma Neumann',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '432bba88-48f7-4b07-b927-69294fbeb4e2',
    'Leon Schwarz',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    'ed029b63-59d5-4332-8b6d-f335fa44ab71',
    'Mia Kaiser',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '087eaa72-b8ba-4ee9-b363-2aa1bb7e0545',
    'Elias Vogel',
  ),
  crew(
    lufthansa,
    CrewRole.fa,
    '8ee60acd-9f61-413b-b613-6eeb43f59e50',
    'Nina Fuchs',
  ),
];
const lufthansaCrew = [
  matthiasBecker,
  stefanHoffmann,
  juliaSchneider,
  felixWagner,
  lenaFischer,
  jonasWeber,
  claudiaRichter,
  thomasKlein,
  sabineWolf,
  ...lufthansaCabin,
];

const AAL4906 = '23952e79-6b38-49ed-a1db-bd4d9b3cedab';
const AAL4908 = 'b3899775-278e-4496-add1-21385a13d93e';
const AAL4909 = '05986dd3-ff01-4112-ad35-ecd85db05c77';
const AAL4910 = 'f14a2141-4737-4622-a387-40513ff3baf1';
const AAL4911 = '7105891a-8008-4b47-b473-c81c97615ad7';
const AAL4912 = '2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d';
const AAL4913 = '04be266c-df78-4bec-9f50-281cc02ce7f2';
const AAL4914 = '17d2f703-957d-4ad1-a620-3c187a70c26a';
const AAL4915 = '5aada8ba-60c1-4e93-bcee-b59a7c555fdd';
const AAL4916 = '38644393-deee-434d-bfd1-7242abdbc4e1';
const AAL4917 = 'd085c107-308d-48e6-9c93-beca6552a8a3';
const AAL4918 = '5f2c6e3d-9b4a-4d18-8e72-1a3c9f5b8d04';
const AAL4919 = '7d8a3c91-5e62-4b41-9c08-2f6b1d7e3a45';
const DLH40 = '48760636-9520-4863-b32f-f3618556feb7';
const DLH42 = '006f0754-1ed7-4ae1-9f91-fae2d446a6e7';
const DLH43 = 'd4a25ef2-39cf-484c-af00-a548999e8699';
const DLH81 = '11087d20-ead0-4b7e-97ee-f1ef0ea29e4f';
const DLH83 = '7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67';
const DLH102 = '1e9f4176-188f-41a5-a9d1-25a96579f46d';
const DLH103 = 'd5e8f1a2-3b4c-4d5e-9f6a-7b8c9d0e1f2a';
const DLH500 = 'eaa29705-1c4b-47a8-b93f-5789df4cd3ef';
const DLH880 = 'b88f1c0d-3a55-4ce0-9f7b-1c2d3e4f5a6b';
const DLH404 = 'e9f9f5db-955b-445f-a72a-96d010d28d7f';
const DLH405 = '57fccfed-61df-4ebf-8594-9ee62935f090';

const threeCabinAmericanCrew = [
  jamesCarter,
  susanBrooks,
  ...americanCabin.slice(0, 2),
];
const fourCabinAmericanCrew = [
  danielHughes,
  karenMitchell,
  ...americanCabin.slice(2, 5),
];
const fiveCabinAmericanCrew = [
  jamesCarter,
  karenMitchell,
  ...americanCabin.slice(2, 6),
];
const otherFourCabinAmericanCrew = [
  danielHughes,
  susanBrooks,
  ...americanCabin.slice(3, 6),
];
const augmentedLufthansaCrew = [
  juliaSchneider,
  felixWagner,
  claudiaRichter,
  ...lufthansaCabin.slice(0, 11),
];

const veraRotationCrew = [
  matthiasBecker,
  claudiaRichter,
  ...lufthansaCabin.slice(4, 14),
];

const rosters: { flightId: string; members: SeededCrew[] }[] = [
  { flightId: AAL4906, members: threeCabinAmericanCrew },
  { flightId: AAL4908, members: fourCabinAmericanCrew },
  { flightId: AAL4909, members: threeCabinAmericanCrew },
  { flightId: AAL4910, members: fourCabinAmericanCrew },
  { flightId: AAL4911, members: fiveCabinAmericanCrew },
  { flightId: AAL4912, members: fiveCabinAmericanCrew },
  { flightId: AAL4913, members: otherFourCabinAmericanCrew },
  { flightId: AAL4914, members: otherFourCabinAmericanCrew },
  { flightId: AAL4915, members: fiveCabinAmericanCrew },
  { flightId: AAL4916, members: fourCabinAmericanCrew },
  { flightId: AAL4917, members: fiveCabinAmericanCrew },
  { flightId: AAL4918, members: otherFourCabinAmericanCrew },
  { flightId: AAL4919, members: fourCabinAmericanCrew },
  {
    flightId: DLH40,
    members: [lenaFischer, thomasKlein, ...lufthansaCabin.slice(6, 16)],
  },
  { flightId: DLH81, members: augmentedLufthansaCrew },
  { flightId: DLH42, members: augmentedLufthansaCrew },
  {
    flightId: DLH43,
    members: [
      matthiasBecker,
      jonasWeber,
      sabineWolf,
      ...lufthansaCabin.slice(8, 17),
    ],
  },
  {
    flightId: DLH102,
    members: [
      stefanHoffmann,
      juliaSchneider,
      jonasWeber,
      sabineWolf,
      ...lufthansaCabin.slice(2, 17),
    ],
  },
  {
    flightId: DLH83,
    members: [
      felixWagner,
      lenaFischer,
      jonasWeber,
      claudiaRichter,
      ...lufthansaCabin,
    ],
  },
  {
    flightId: DLH103,
    members: [
      stefanHoffmann,
      lenaFischer,
      thomasKlein,
      ...lufthansaCabin.slice(0, 9),
    ],
  },
  {
    flightId: DLH880,
    members: [juliaSchneider, sabineWolf, ...lufthansaCabin.slice(11, 14)],
  },
  {
    flightId: DLH500,
    members: [felixWagner, thomasKlein, ...lufthansaCabin.slice(15, 17)],
  },
  { flightId: DLH404, members: veraRotationCrew },
  { flightId: DLH405, members: veraRotationCrew },
];

export async function loadCrew(tx: Prisma.TransactionClient): Promise<void> {
  await tx.crew.createMany({
    data: [...lotCrew, ...americanCrew, ...lufthansaCrew],
  });
}

export async function loadFlightCrew(
  tx: Prisma.TransactionClient,
): Promise<void> {
  await tx.crewOnFlights.createMany({
    data: rosters.flatMap(({ flightId, members }) =>
      members.map((member) => ({ crewId: member.id, flightId })),
    ),
  });
}
