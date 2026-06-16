import { createCallerFactory, createTRPCRouter } from "./trpc";
import { userRouter } from "./routers/user";
import { setRouter } from "./routers/set";
import { cardRouter } from "./routers/card";
import { userCardRouter } from "./routers/user-card";
import { wishlistRouter } from "./routers/wishlist";
import { pokemonRouter } from "./routers/pokemon";

export const appRouter = createTRPCRouter({
  user: userRouter,
  set: setRouter,
  card: cardRouter,
  userCard: userCardRouter,
  wishlist: wishlistRouter,
  pokemon: pokemonRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
