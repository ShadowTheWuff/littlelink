import { checkBotId } from 'botid/server';

export async function POST(request) {
    try {
        const result = await checkBotId({
            advancedOptions: {
                checkLevel: 'basic'
            }
        });

        return Response.json(
            {
                verified: !result.isBot,
                isBot: result.isBot
            },
            {
                status: result.isBot ? 403 : 200,
                headers: {
                    'Cache-Control': 'no-store'
                }
            }
        );
    } catch {
        return Response.json(
            { error: 'Verification unavailable' },
            { status: 503 }
        );
    }
}