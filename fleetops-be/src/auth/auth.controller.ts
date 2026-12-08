import { Controller, All, Req, Res } from "@nestjs/common";
import { auth } from "@/lib/auth";
import { toNodeHandler } from "better-auth/node";
import { Request, Response } from "express";

const handler = toNodeHandler(auth);

@Controller("/api/auth")
export class AuthController {
  @All("*")
  async handleAuth(@Req() req: Request, @Res() res: Response) {
    return handler(req, res);
  }
}
