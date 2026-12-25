//==========================================================================================//
//  Animal Status — Species Resolver Registry                                               //
//  Extensible registration mechanism for species-specific resolvers.                       //
//==========================================================================================//

import type { SpeciesResolverConfig } from "./types";

// -----------------------------------------------------------------------------
// Registry
// -----------------------------------------------------------------------------

export class SpeciesResolverRegistry {
  private readonly resolvers = new Map<string, SpeciesResolverConfig>();

  /**
   * Register a species resolver.
   * Throws if the species is already registered (no silent replacement).
   */
  register(config: SpeciesResolverConfig): void {
    if (this.resolvers.has(config.species)) {
      throw new Error(
        `Species resolver already registered for "${config.species}". ` +
          "Duplicate registration is not permitted.",
      );
    }
    this.resolvers.set(config.species, config);
  }

  /**
   * Retrieve a registered resolver by species.
   * Returns undefined when the species is not registered.
   */
  get(species: string): SpeciesResolverConfig | undefined {
    return this.resolvers.get(species);
  }

  /**
   * Check whether a species has a registered resolver.
   */
  has(species: string): boolean {
    return this.resolvers.has(species);
  }

  /**
   * List all registered species identifiers.
   */
  listSpecies(): readonly string[] {
    return Array.from(this.resolvers.keys());
  }
}

// -----------------------------------------------------------------------------
// Singleton registry instance
// -----------------------------------------------------------------------------

export const speciesResolverRegistry = new SpeciesResolverRegistry();
