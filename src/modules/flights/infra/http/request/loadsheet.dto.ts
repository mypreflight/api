import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

export class LoadsheetListFilters {
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  final?: boolean;
}
