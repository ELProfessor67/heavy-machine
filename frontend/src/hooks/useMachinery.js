import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { machineryService } from '../services/machinery.service'

export function useMachinery(params = {}) {
  return useQuery({
    queryKey: ['machinery', params],
    queryFn: () => machineryService.getAll(params),
  })
}

export function useMachineryById(id) {
  return useQuery({
    queryKey: ['machinery', id],
    queryFn: () => machineryService.getById(id),
    enabled: !!id,
  })
}

export function useCreateMachinery() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => machineryService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['machinery'] })
    },
  })
}

export function useUpdateMachinery() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => machineryService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['machinery'] })
    },
  })
}

export function useDeleteMachinery() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => machineryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['machinery'] })
    },
  })
}