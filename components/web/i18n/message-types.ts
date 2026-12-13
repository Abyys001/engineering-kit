/** A count-dependent message; `n` in params selects the form (Intl.PluralRules). Persian nouns don't inflect after numbers, so fa usually uses a plain string. */
export interface Plural {
  one?: string
  other: string
}

type Leaf = string | Plural

/** A plural leaf has only `one`/`other` keys — a namespace that merely contains an `other` key (e.g. equipment.other) is not one. */
type IsLeaf<V> = V extends string
  ? true
  : V extends Plural
    ? [Exclude<keyof V, 'one' | 'other'>] extends [never] ? true : false
    : false

/** Shape every locale must match: same keys as English, any string values. */
export type Shape<T> = {
  -readonly [K in keyof T]: IsLeaf<T[K]> extends true ? Leaf : Shape<T[K]>
}

/** Dotted key paths, e.g. `'common.save'`. */
export type Paths<T, P extends string = ''> = {
  [K in keyof T & string]: IsLeaf<T[K]> extends true ? `${P}${K}` : Paths<T[K], `${P}${K}.`>
}[keyof T & string]
