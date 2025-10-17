import { Document } from 'mongoose';
export type InstanceDocument = Instance & Document;
export declare class Instance {
    instanceId: string;
    name: string;
    type: string;
    levelReq: number;
    staminaCost: number;
    rewardsTableId: string;
    dailyLimit: number;
    difficulty: number;
    recommendedPower: number;
    enemies: Array<{
        templateId: string;
        level: number;
        count: number;
    }>;
    pity: {
        enabled: boolean;
        counter: number;
        guaranteedRarity: string;
    };
    description: string;
    icon: string;
}
export declare const InstanceSchema: import("mongoose").Schema<Instance, import("mongoose").Model<Instance, any, any, any, Document<unknown, any, Instance, any, {}> & Instance & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Instance, Document<unknown, {}, import("mongoose").FlatRecord<Instance>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Instance> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
