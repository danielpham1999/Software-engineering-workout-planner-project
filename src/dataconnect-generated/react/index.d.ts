import { CreateUserData, ListExercisesData, UpdateExerciseData, UpdateExerciseVariables, ListPublicWorkoutRoutinesData } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateUser(options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, void>): UseDataConnectMutationResult<CreateUserData, undefined>;
export function useCreateUser(dc: DataConnect, options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, void>): UseDataConnectMutationResult<CreateUserData, undefined>;

export function useListExercises(options?: useDataConnectQueryOptions<ListExercisesData>): UseDataConnectQueryResult<ListExercisesData, undefined>;
export function useListExercises(dc: DataConnect, options?: useDataConnectQueryOptions<ListExercisesData>): UseDataConnectQueryResult<ListExercisesData, undefined>;

export function useUpdateExercise(options?: useDataConnectMutationOptions<UpdateExerciseData, FirebaseError, UpdateExerciseVariables>): UseDataConnectMutationResult<UpdateExerciseData, UpdateExerciseVariables>;
export function useUpdateExercise(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateExerciseData, FirebaseError, UpdateExerciseVariables>): UseDataConnectMutationResult<UpdateExerciseData, UpdateExerciseVariables>;

export function useListPublicWorkoutRoutines(options?: useDataConnectQueryOptions<ListPublicWorkoutRoutinesData>): UseDataConnectQueryResult<ListPublicWorkoutRoutinesData, undefined>;
export function useListPublicWorkoutRoutines(dc: DataConnect, options?: useDataConnectQueryOptions<ListPublicWorkoutRoutinesData>): UseDataConnectQueryResult<ListPublicWorkoutRoutinesData, undefined>;
