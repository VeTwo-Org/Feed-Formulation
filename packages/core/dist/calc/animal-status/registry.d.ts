import type { SpeciesResolverConfig } from "./types";
export declare class SpeciesResolverRegistry {
    private readonly resolvers;
    /**
     * Register a species resolver.
     * Throws if the species is already registered (no silent replacement).
     */
    register(config: SpeciesResolverConfig): void;
    /**
     * Retrieve a registered resolver by species.
     * Returns undefined when the species is not registered.
     */
    get(species: string): SpeciesResolverConfig | undefined;
    /**
     * Check whether a species has a registered resolver.
     */
    has(species: string): boolean;
    /**
     * List all registered species identifiers.
     */
    listSpecies(): readonly string[];
    /**
     * Clear all registered resolvers.
     * Primarily intended for test cleanup so mock registrations do not leak
     * across test files that share module state.
     */
    clear(): void;
    /**
     * Unregister a single species resolver.
     * No-op when the species is not registered.
     * Used for targeted test cleanup that must preserve other registrations
     * (e.g. the built-in Horse resolver).
     */
    unregister(species: string): void;
}
export declare const speciesResolverRegistry: SpeciesResolverRegistry;
//# sourceMappingURL=registry.d.ts.map