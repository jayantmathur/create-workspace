import { createServerFn } from "@tanstack/react-start";
import { prismaPG as db } from "#/db";

/*

Example use

* import { getOrgs } from '#/lib/db/serverfns';

export const Route = createFileRoute("/")({
  component: Home,
*  loader: () => {
*    return getOrgs();
*  },
  ...
});


function Home() {
*  const orgs  = Route.useLoaderData(); 
  ...
}

*/

const getOrgs = createServerFn({ method: "GET" }).handler(async () => {
  return db.org.findMany();
});
