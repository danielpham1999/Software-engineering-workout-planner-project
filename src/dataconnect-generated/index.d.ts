import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface CreateUserData {
  user_insert: User_Key;
}

export interface Exercise_Key {
  id: UUIDString;
  __typename?: 'Exercise_Key';
}

export interface ListExercisesData {
  exercises: ({
    id: UUIDString;
    name: string;
    description?: string | null;
  } & Exercise_Key)[];
}

export interface ListPublicWorkoutRoutinesData {
  workoutRoutines: ({
    id: UUIDString;
    name: string;
    description?: string | null;
  } & WorkoutRoutine_Key)[];
}

export interface RoutineExercise_Key {
  workoutRoutineId: UUIDString;
  exerciseId: UUIDString;
  __typename?: 'RoutineExercise_Key';
}

export interface SessionPerformance_Key {
  workoutSessionId: UUIDString;
  exerciseId: UUIDString;
  __typename?: 'SessionPerformance_Key';
}

export interface UpdateExerciseData {
  exercise_update?: Exercise_Key | null;
}

export interface UpdateExerciseVariables {
  id: UUIDString;
  name?: string | null;
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

export interface WorkoutRoutine_Key {
  id: UUIDString;
  __typename?: 'WorkoutRoutine_Key';
}

export interface WorkoutSession_Key {
  id: UUIDString;
  __typename?: 'WorkoutSession_Key';
}

interface CreateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<CreateUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<CreateUserData, undefined>;
  operationName: string;
}
export const createUserRef: CreateUserRef;

export function createUser(): MutationPromise<CreateUserData, undefined>;
export function createUser(dc: DataConnect): MutationPromise<CreateUserData, undefined>;

interface ListExercisesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListExercisesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListExercisesData, undefined>;
  operationName: string;
}
export const listExercisesRef: ListExercisesRef;

export function listExercises(): QueryPromise<ListExercisesData, undefined>;
export function listExercises(dc: DataConnect): QueryPromise<ListExercisesData, undefined>;

interface UpdateExerciseRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateExerciseVariables): MutationRef<UpdateExerciseData, UpdateExerciseVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateExerciseVariables): MutationRef<UpdateExerciseData, UpdateExerciseVariables>;
  operationName: string;
}
export const updateExerciseRef: UpdateExerciseRef;

export function updateExercise(vars: UpdateExerciseVariables): MutationPromise<UpdateExerciseData, UpdateExerciseVariables>;
export function updateExercise(dc: DataConnect, vars: UpdateExerciseVariables): MutationPromise<UpdateExerciseData, UpdateExerciseVariables>;

interface ListPublicWorkoutRoutinesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListPublicWorkoutRoutinesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListPublicWorkoutRoutinesData, undefined>;
  operationName: string;
}
export const listPublicWorkoutRoutinesRef: ListPublicWorkoutRoutinesRef;

export function listPublicWorkoutRoutines(): QueryPromise<ListPublicWorkoutRoutinesData, undefined>;
export function listPublicWorkoutRoutines(dc: DataConnect): QueryPromise<ListPublicWorkoutRoutinesData, undefined>;

