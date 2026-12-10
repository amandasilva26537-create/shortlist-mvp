import assert from "node:assert/strict";
import { showsAllExperiences, visibleExperiences } from "../src/lib/experience-scope.ts";

const traj = [
  { company: "A", start: "2023", end: "Atual" },
  { company: "B", start: "2015", end: "2018" },
  { company: "C" },
];
// antigo: filtra por 2020
const old = { created_at: "2026-12-09T20:00:00Z", trajectory: traj };
assert.equal(showsAllExperiences(old), false);
assert.deepEqual(visibleExperiences(old).map((x) => x.exp.company), ["A", "C"]);
assert.deepEqual(visibleExperiences(old).map((x) => x.index), [0, 2]);
// 10/12 00:00 em Brasília = 03:00Z → já é novo
assert.equal(showsAllExperiences({ created_at: "2026-12-10T03:00:00Z" }), true);
assert.equal(showsAllExperiences({ created_at: "2026-12-10T02:59:59Z" }), false);
const novo = { created_at: "2026-12-10T18:00:00Z", trajectory: traj };
assert.deepEqual(visibleExperiences(novo).map((x) => x.exp.company), ["A", "B", "C"]);
assert.deepEqual(visibleExperiences(novo).map((x) => x.index), [0, 1, 2]);
// sem created_at (ex.: visão sem a coluna) → trata como antigo
assert.equal(showsAllExperiences({ trajectory: traj }), false);
assert.deepEqual(visibleExperiences({}), []);
console.log("EXPERIÊNCIAS: TODOS OS TESTES OK");
