import { initBotId } from 'botid/client/core';

initBotId({
    protect: [
        {
            path: '/api/botid-check',
            method: 'POST',
            advancedOptions: {
                checkLevel: 'basic'
            }
        }
    ]
});

window.checkBot = async function () {
    const response = await fetch('/api/botid-check', {
        method: 'POST'
    });

    console.log(await response.json());
};