import { initial, firstNote } from "../src/initial.js";
import { writeFileSync } from "node:fs";
const json = JSON.stringify(initial).replaceAll("'", "''");
writeFileSync(
  "supabase/seed.sql",
  `begin;
insert into public.workspace(singleton,revision,data) values(true,1,'${json}'::jsonb) on conflict do nothing;
insert into public.editions(revision,data,note) select revision,data,'${firstNote}' from public.workspace where revision=1 on conflict do nothing;
commit;
`,
);
