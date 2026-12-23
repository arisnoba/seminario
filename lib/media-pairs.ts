type Pairable = { pairNext?: boolean };

/** Splits media into the rows of the detail page: a pair where an item asks for its next one, else one each. */
export function pairMedia<T extends Pairable>(media: readonly T[]): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < media.length; index += rows[rows.length - 1].length) {
    rows.push(media.slice(index, index + (media[index].pairNext ? 2 : 1)));
  }
  return rows;
}

/** Turns the pair on or off. Off leaves no field behind, so the item equals one that was never paired. */
export function togglePair<T extends Pairable>(item: T): T {
  const { pairNext, ...rest } = item;
  return (pairNext ? rest : { ...rest, pairNext: true }) as T;
}
