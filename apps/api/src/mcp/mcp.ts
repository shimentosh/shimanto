import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Module,
  Post,
  Req,
  Res,
  UnauthorizedException,
  VERSION_NEUTRAL,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createServer } from '@shimanto/mcp';
import { API_KEY_PREFIX } from '@shimanto/types';
import type { Response } from 'express';
import type { AuthedRequest } from '../auth/auth.types.js';
import { AdminAuth, AnyKeyAccess } from '../auth/guards.js';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';

/**
 * The store's MCP server over HTTP, at `https://api.shimanto.xyz/mcp`, so any AI bot that speaks
 * MCP (Grok, ChatGPT, Claude, Cursor, n8n…) can run the store with an admin API key, with nothing
 * to install. Sign with `Authorization: Bearer sxk_…`; clients that only take a URL can use
 * `/mcp?key=sxk_…` (moved into the header before logging, see bootstrap).
 *
 * Stateless: each POST gets a fresh server whose tools call this API on loopback with the same
 * key, so every guard, the key's access level, validation and the audit log apply unchanged.
 */
@ApiExcludeController()
@AdminAuth()
@AnyKeyAccess()
@Controller({ path: 'mcp', version: VERSION_NEUTRAL })
export class McpController {
  constructor(@Inject(ENV) private readonly env: Env) {}

  @Post()
  async handle(@Req() req: AuthedRequest, @Res() res: Response) {
    const header = req.headers.authorization ?? '';
    const key = header.startsWith(`Bearer ${API_KEY_PREFIX}`) ? header.slice(7) : null;
    // Admin browser sessions authenticate too; the MCP endpoint is for keys only.
    if (!key || !req.apiKeyId) {
      throw new UnauthorizedException('Use an admin API key: Authorization: Bearer sxk_…');
    }

    const server = createServer({
      apiUrl: `http://127.0.0.1:${this.env.PORT}`,
      apiKey: key,
      siteUrl: this.env.SITE_URL,
      access: req.apiKeyAccess ?? 'FULL',
      // Hosted: never read this machine's files, only public https URLs.
      allowLocalFiles: false,
      // Behind the proxy, rate limits stay per bot instead of one shared loopback address.
      headers: this.env.TRUST_PROXY && req.ip ? { 'X-Forwarded-For': req.ip } : undefined,
    });
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    res.on('close', () => {
      void transport.close();
      void server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  }

  /** Stateless server: no server-sent stream and no sessions to end. */
  @Get()
  @HttpCode(405)
  stream() {
    return methodNotAllowed();
  }

  @Delete()
  @HttpCode(405)
  end() {
    return methodNotAllowed();
  }
}

function methodNotAllowed() {
  return {
    jsonrpc: '2.0',
    error: { code: -32000, message: 'Method not allowed. POST MCP messages to /mcp.' },
    id: null,
  };
}

@Module({ controllers: [McpController] })
export class McpModule {}
