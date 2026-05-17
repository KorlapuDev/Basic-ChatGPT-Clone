const input = document.querySelector('#input');
const messages = document.querySelector('#messages');
const askBtn = document.querySelector('#ask');
const emptyState = document.querySelector('#empty-state');

const threadId = Date.now().toString(36) + Math.random().toString(36).substring(2, 8);

input?.addEventListener('keydown', handleEnter);
askBtn?.addEventListener('click', handleAsk);

const loading = document.createElement('div');
loading.className =
    'my-3 flex max-w-[85%] items-center gap-2 text-sm text-zinc-500 animate-pulse sm:my-4';
loading.setAttribute('role', 'status');
loading.textContent = 'Thinking…';

function clearEmptyState() {
    emptyState?.remove();
}

async function generate(text) {
    /**
     * 1. append message to ui
     * 2. Send it to the LLM
     * 3. Append response to the ui
     */
    clearEmptyState();

    const msg = document.createElement('div');
    msg.className =
        'my-3 ml-auto max-w-[85%] rounded-2xl border border-zinc-700/80 bg-zinc-800/90 px-4 py-2.5 text-[15px] leading-relaxed text-zinc-100 shadow-sm sm:my-4';
    msg.textContent = text;
    messages?.appendChild(msg);
    messages?.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' });
    input.value = '';
    input?.focus();

    messages?.appendChild(loading);

    let assistantMessage;
    try {
        assistantMessage = await callServer(text);
    } catch (err) {
        loading.remove();
        const errEl = document.createElement('div');
        errEl.className =
            'my-3 mr-auto max-w-[85%] rounded-2xl border border-red-900/60 bg-red-950/40 px-4 py-2.5 text-sm text-red-200 sm:my-4';
        errEl.textContent =
            err instanceof Error ? err.message : 'Something went wrong. Try again.';
        messages?.appendChild(errEl);
        return;
    }

    const assistantMsgElem = document.createElement('div');
    assistantMsgElem.className =
        'my-3 mr-auto max-w-[85%] text-[15px] leading-relaxed text-zinc-300 sm:my-4';
    assistantMsgElem.textContent = assistantMessage;

    loading.remove();

    messages?.appendChild(assistantMsgElem);
    messages?.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' });
}

async function callServer(inputText) {
    const response = await fetch('http://localhost:3001/chat', {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
        },
        body: JSON.stringify({ threadId: threadId, message: inputText }),
    });

    if (!response.ok) {
        throw new Error('Error generating the response.');
    }

    const result = await response.json();
    return result.message;
}

async function handleAsk() {
    const text = input?.value.trim();
    if (!text) {
        return;
    }

    await generate(text);
}

function handleEnter(e) {
    if (e.key !== 'Enter' || e.shiftKey) {
        return;
    }
    e.preventDefault();
    const text = input?.value.trim();
    if (!text) {
        return;
    }
    void generate(text);
}
