import { z } from "zod";
import os from "node:os";
export const out = z.string().parse("hi") + os.platform();
