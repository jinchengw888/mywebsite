export declare class DataController {
    private sectData;
    private petData;
    private itemData;
    constructor();
    getSects(): {
        success: boolean;
        data: any;
    };
    getPets(): {
        success: boolean;
        data: any;
    };
    getItems(): {
        success: boolean;
        data: {
            items: any;
            equipment: any;
        };
    };
}
