import {
    CanActivate,
    ExecutionContext,
    Injectable,
    ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';


@Injectable()
export class ApiKeyGuard implements CanActivate {
    constructor(private config: ConfigService) {}
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const apiKey = request.headers['x-api-key'];
        const expectedKey = this.config.get<string>('API_ACCESS_KEY');


        if (!apiKey || apiKey !== expectedKey) {
            throw new ForbiddenException('Invalid API key');
        }
        return true;
    }
}