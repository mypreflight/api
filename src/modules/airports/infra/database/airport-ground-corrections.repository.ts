import { Injectable } from '@nestjs/common';
import { Prisma } from 'prisma/client/client';
import { PrismaService } from '../../../../core/provider/prisma/prisma.service';
import { StoredGroundCorrection } from '../../model/ground-correction.model';
import { GroundPosition, GroundSection } from '../../model/ground-detail.model';

const selectCorrection = {
  id: true,
  section: true,
  elementId: true,
  lines: true,
  importedLines: true,
  correctedAt: true,
  correctedBy: { select: { id: true, name: true } },
} as const satisfies Prisma.AirportGroundCorrectionSelect;

type CorrectionRow = Prisma.AirportGroundCorrectionGetPayload<{
  select: typeof selectCorrection;
}>;

function toStoredCorrection(row: CorrectionRow): StoredGroundCorrection {
  return {
    ...row,
    section: row.section as GroundSection,
    lines: row.lines as unknown as GroundPosition[][],
    importedLines: row.importedLines as unknown as GroundPosition[][],
  };
}

@Injectable()
export class AirportGroundCorrectionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** One correction per element: correcting it again replaces the last one. */
  async save(
    airportId: string,
    section: GroundSection,
    elementId: string,
    lines: GroundPosition[][],
    importedLines: GroundPosition[][],
    correctedById: string,
  ): Promise<void> {
    const data = {
      lines,
      importedLines,
      correctedById,
      correctedAt: new Date(),
    };

    await this.prisma.airportGroundCorrection.upsert({
      where: {
        airportId_section_elementId: { airportId, section, elementId },
      },
      create: { airportId, section, elementId, ...data },
      update: data,
    });
  }

  async findAll(airportId: string): Promise<StoredGroundCorrection[]> {
    const rows = await this.prisma.airportGroundCorrection.findMany({
      where: { airportId },
      select: selectCorrection,
      orderBy: [{ correctedAt: 'desc' }, { elementId: 'asc' }],
    });

    return rows.map(toStoredCorrection);
  }

  /** Answers the correction it removed, null when the airport held none. */
  async remove(
    airportId: string,
    id: string,
  ): Promise<StoredGroundCorrection | null> {
    const row = await this.prisma.airportGroundCorrection.findFirst({
      where: { id, airportId },
      select: selectCorrection,
    });

    const { count } = await this.prisma.airportGroundCorrection.deleteMany({
      where: { id, airportId },
    });

    return row !== null && count > 0 ? toStoredCorrection(row) : null;
  }
}
