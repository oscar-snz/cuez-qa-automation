import { BaseApiClient } from './BaseApiClient';
import type { RoomInput } from '../helpers/testData';

export interface Room extends RoomInput {
  roomid: number;
}

export class RoomApi extends BaseApiClient {
  /** POST /api/room (admin). Returns the created room with its id. */
  async create(room: RoomInput): Promise<Room> {
    const response = await this.withRetry(() => this.request.post('/api/room', { data: room }));
    await this.expectStatus(response, [200, 201]);
    return (await response.json()) as Room;
  }

  /**
   * DELETE /api/room/{id} (admin). 404 is accepted: the shared demo resets its
   * data about every 10 minutes and may already have removed the room.
   */
  async delete(roomId: number): Promise<void> {
    const response = await this.withRetry(() => this.request.delete(`/api/room/${roomId}`));
    await this.expectStatus(response, [200, 202, 404]);
  }
}
