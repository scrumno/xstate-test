import {assign, createMachine, setup} from "xstate";

type Context = {
    brightness: number;
    color: 'white' | 'red';
}

type Events =
    | { type: 'TOGGLE' }
    | { type: 'SET_BRIGHTNESS'; brightness: number }
    | { type: 'COLOR_RED' };

const lightMachine = setup({
    types: {
        context: {} as Context,
        events: {} as Events
    },
    actions: {
        upgradeBrightness: assign({
            brightness: ({event}) => {
                if (event.type !== 'SET_BRIGHTNESS') return 0;

                return Math.max(0, Math.min(100, event.brightness));
             }
        }),
        setRedMode: assign({
            color: 'red',
            brightness: 100,
        }),
        resetColor: assign({
            color: 'white',
        })
    },
}).createMachine({
    id: "light",
    initial: 'off',
    context: {
        brightness: 0,
        color: 'white',
    },
    states: {
        off: {
            on: {
                TOGGLE: {
                    target: 'on',
                    actions: assign({
                        brightness: ({context}) => context.brightness === 0 ? 50 : context.brightness
                    })
                }
            }
        },
        on: {
            on: {
                TOGGLE: {target: 'off'},
                SET_BRIGHTNESS: {
                    actions: ['upgradeBrightness', 'resetColor'],
                    target: '.checking',
                },

                COLOR_RED: {
                    actions: ['setRedMode'],
                    target: '.checking',
                }
            },

            initial: 'checking',
            states: {
                checking: {
                    always: [
                        {
                            target: "overheating",
                            guard: ({context}) => context.brightness > 90
                        },
                        {
                            target: 'safe',
                        }
                    ]
                },
                safe: {},
                overheating: {
                    after: {
                        10000: {
                            target: '#light.broken'
                        }
                    }
                }
            }
        },
        broken: {
            id: 'broken',
            type: 'final',
            entry: assign({brightness: 0})
        }
    }
})