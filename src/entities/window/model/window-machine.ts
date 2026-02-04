import {assign, setup} from "xstate";



const windowMachine = setup({
    types: {
        context: {} as {
            counter: number,
            color: 'white' | 'orange',
        },
        events: {} as {
            type: 'TOGGLE',
        } | {
            type: 'COLOR_WARNING'
        }
    },
    actions: {
        increment: assign({
            counter: ({context}) => context.counter + 1,
        }),
        setWarning: assign({
            color: ({context}) => context.color = 'orange',
        }),
        clearWarning: assign({
            color: ({context}) => context.color = 'white',
        })

    },
}).createMachine({
    id: 'window',
    context: {
        counter: 0,
        color: 'white',
    },
    initial: 'closed',
    states: {
        closed: {
            on: {
                TOGGLE: {
                    target: 'open',
                    actions: ['increment'],
                },
                COLOR_WARNING: {
                    target: 'checking',
                }
            }
        },
        open: {
            on: {
                TOGGLE: {
                    target: 'close',
                    actions: ['increment', 'clearWarning'],
                },
                COLOR_WARNING: {
                    target: 'checking',
                }
            }
        },
        checking: {
            states: {
                check: {
                    always: [
                        {
                            target: "overheating",
                            guard: ({context}) => context.counter > 5
                        },
                        {
                            target: 'safe',
                        }
                    ],
                },
                safe: {},
                overheating: {
                    after: {
                        2000: {
                            target: '#window.jammed',
                            actions: ['setWarning'],
                        }
                    }
                }
            },
        },
        jammed: {
            type: 'final',
            entry: assign({
                counter: ({context}) => context.counter = 0,
            })
        }
    }
})